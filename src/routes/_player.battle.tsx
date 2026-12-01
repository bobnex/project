import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, query, where, limit, deleteDoc, doc, getDocs } from "firebase/firestore";
import {
  Bell,
  Clock,
  Copy,
  DoorOpen,
  Eye,
  Ghost,
  HelpCircle,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  Plus,
  Radio,
  Search,
  Settings2,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { CourseMultiSelect } from "@/components/game/course-multiselect";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlayerAvatar } from "@/components/game/Avatar";
import { useApp } from "@/lib/app-context";
import { createRoom, findClassicMatch, joinRoomByCode, joinRush } from "@/lib/engine";
import { useSubjects } from "@/lib/subjects";
import { pageMeta } from "@/lib/meta";
import { ringEveryone } from "@/components/game/RingListener";
import { play } from "@/lib/sfx";
import type { Mode, Match } from "@/lib/game-rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_player/battle")({
  head: () =>
    pageMeta("Battle Arena", "Find a 1v1 opponent, team up for 2v2 Tag Team, race the clock, or spectate live battles."),
  component: Battle,
});

export function Battle() {
  const { fb, user, profile, settings, isAdmin } = useApp();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<string[]>([]);
  const subjects = useSubjects(fb?.db);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const cancelRef = useRef<null | (() => Promise<void>)>(null);

  // Private room modal state
  const [configureMode, setConfigureMode] = useState<Mode | null>(null);
  const [roomCourses, setRoomCourses] = useState<string[]>([]);
  const [roomSec, setRoomSec] = useState<number>(15);
  const [roomCount, setRoomCount] = useState<number>(20);
  const [createdRoom, setCreatedRoom] = useState<{ id: string; code: string; mode: Mode } | null>(null);

  // Spectatable active battles
  const [activeMatches, setActiveMatches] = useState<Match[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  const [waited, setWaited] = useState(false);
  const [ghostReady, setGhostReady] = useState(false);

  useEffect(() => () => { cancelRef.current?.(); }, []);

  useEffect(() => {
    if (!searching) {
      setWaited(false);
      setGhostReady(false);
      return;
    }
    const ghostWaitMs = (settings.ghostWaitSeconds ?? 25) * 1000;
    const t = setTimeout(() => setWaited(true), 10_000);
    const g = setTimeout(() => setGhostReady(true), ghostWaitMs);
    return () => {
      clearTimeout(t);
      clearTimeout(g);
    };
  }, [searching, settings.ghostWaitSeconds]);

  // Subscribe to active battles for live spectating
  useEffect(() => {
    if (!fb) return;
    try {
      const q = query(
        collection(fb.db, "matches"),
        where("status", "in", ["active", "countdown", "waiting"]),
        limit(50)
      );
      const unsub = onSnapshot(
        q,
        (snap) => {
          const list: Match[] = [];
          const now = Date.now();
          const maxAge = 3 * 60 * 60 * 1000; // Filter out matches older than 3 hours

          snap.forEach((docSnap) => {
            const data = docSnap.data() as Omit<Match, "id">;
            const created = data.createdAt || 0;
            // Only include recent active battles or non-expired waiting rooms
            if (!created || now - created < maxAge) {
              list.push({ id: docSnap.id, ...data });
            }
          });

          // Sort client side: active matches first, then countdown, then waiting (newest first)
          list.sort((a, b) => {
            const priority: Record<string, number> = { active: 3, countdown: 2, waiting: 1 };
            const pA = priority[a.status] || 0;
            const pB = priority[b.status] || 0;
            if (pA !== pB) return pB - pA;
            return (b.createdAt || 0) - (a.createdAt || 0);
          });
          setActiveMatches(list);
          setLoadingMatches(false);
        },
        () => {
          setLoadingMatches(false);
        }
      );
      return () => unsub();
    } catch {
      setLoadingMatches(false);
    }
  }, [fb]);

  if (!fb || !user || !profile) return null;
  const locked = profile.status !== "approved";
  const go = (id: string) => navigate({ to: "/match/$matchId", params: { matchId: id } });

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  // Admin delete single battle
  async function handleDeleteBattle(matchId: string, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    if (!fb || !isAdmin) return;
    if (!window.confirm("Delete this battle permanently? It will immediately disappear from the Spectate Arena.")) {
      return;
    }
    try {
      await deleteDoc(doc(fb.db, "matches", matchId));
      toast.success("Battle deleted permanently");
    } catch (err) {
      toast.error("Failed to delete battle: " + (err as Error).message);
    }
  }

  // Admin bulk cleanup of all stale/abandoned battles older than 1 hour
  async function handleCleanStaleBattles() {
    if (!fb || !isAdmin) return;
    if (!window.confirm("Scan and permanently delete all stale/abandoned battles older than 1 hour?")) {
      return;
    }
    setBusy("cleaning-stale");
    try {
      const q = query(
        collection(fb.db, "matches"),
        where("status", "in", ["active", "countdown", "waiting"]),
        limit(100)
      );
      const snap = await getDocs(q);
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      let count = 0;
      const deletePromises: Promise<void>[] = [];

      snap.forEach((d) => {
        const data = d.data();
        const createdAt = data.createdAt || 0;
        if (!createdAt || createdAt < oneHourAgo) {
          count++;
          deletePromises.push(deleteDoc(doc(fb.db, "matches", d.id)));
        }
      });

      await Promise.all(deletePromises);
      if (count > 0) {
        toast.success(`Successfully cleaned and deleted ${count} stale battle(s)`);
      } else {
        toast.info("No stale battles found to clean");
      }
    } catch (err) {
      toast.error("Error cleaning stale battles: " + (err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function openRoomConfig(mode: Mode) {
    setConfigureMode(mode);
    setRoomCourses(courses);
    setRoomSec(mode === "rush" ? 25 : 15);
    setRoomCount(mode === "rush" ? 25 : 20);
  }

  async function handleCreateConfiguredRoom() {
    if (!configureMode || !fb || !user || !profile) return;
    await run("custom-room", async () => {
      const mode = configureMode;
      const room = await createRoom(fb.db, user.uid, profile.username, mode, roomCourses, {
        secondsPerQuestion: roomSec,
        questionCount: roomCount,
      });
      if (!room.code) throw new Error("The room was created without an invite code. Please try again.");
      setConfigureMode(null);
      setCreatedRoom({ ...room, mode });
    });
  }

  async function copyRoomCode() {
    if (!createdRoom) return;
    try {
      await navigator.clipboard.writeText(createdRoom.code);
      toast.success("Room code copied");
    } catch {
      toast.error("Could not copy automatically. Select the code above to copy it.");
    }
  }

  async function shareRoomInvite() {
    if (!createdRoom) return;
    const modeName = createdRoom.mode === "duo" ? "2v2 Tag Team" : createdRoom.mode === "rush" ? "Rush" : "1v1";
    const text = `Join my private ${modeName} battle on Juvora with room code ${createdRoom.code}.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Private battle room invite", text });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Invite copied");
    } catch {
      toast.error("Could not copy the invite. Share the room code shown above.");
    }
  }

  async function startSearch() {
    setSearching(true);
    try {
      cancelRef.current = await findClassicMatch(
        fb!.db,
        user!.uid,
        profile!.username,
        courses,
        (id) => {
          cancelRef.current = null;
          setSearching(false);
          play("found");
          go(id);
        },
        profile!.rp ?? 0
      );
    } catch (e) {
      setSearching(false);
      toast.error((e as Error).message);
    }
  }

  async function cancelSearch() {
    await cancelRef.current?.();
    cancelRef.current = null;
    setSearching(false);
  }

  return (
    <div className="space-y-6">
      {locked && (
        <div className="surface-card flex items-center gap-3 p-3 text-sm">
          <Lock className="text-warning size-5" /> Battles unlock once an admin approves your account.
        </div>
      )}

      {/* Tabs for Battles vs Live Spectator Hub */}
      <Tabs defaultValue="play" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="grid w-full sm:w-auto grid-cols-2">
            <TabsTrigger value="play" className="gap-2">
              <Swords className="size-4" /> Battle Modes
            </TabsTrigger>
            <TabsTrigger value="spectate" className="gap-2">
              <Radio className="size-4 text-warning animate-pulse" /> Spectate ({activeMatches.length})
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-xs font-semibold">Filter Courses:</span>
            <CourseMultiSelect value={courses} onChange={setCourses} subjects={subjects} />
          </div>
        </div>

        {/* Tab 1: Play Battles */}
        <TabsContent value="play" className="space-y-6 m-0">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Classic 1v1 */}
            <div className="hero-card relative overflow-hidden p-5">
              <Swords className="text-primary/10 absolute -top-4 -right-4 size-36" />
              <div className="bg-primary/15 text-primary mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Swords className="size-3.5" /> CLASSIC 1V1
              </div>
              <h2 className="text-2xl font-extrabold">Head-to-head duel</h2>
              <p className="text-muted-foreground mt-1 text-sm">20 questions · 15 seconds each · ranked</p>
              <div className="mt-5 space-y-3">
                <Button variant="hero" size="lg" className="w-full" disabled={locked || searching} onClick={startSearch}>
                  <Search /> Find opponent
                </Button>
                <Button variant="glass" size="lg" className="w-full" disabled={locked || !!busy} onClick={() => openRoomConfig("classic")}>
                  <Plus /> Create private room
                </Button>
              </div>
            </div>

            {/* 50 Players Rush */}
            <div className="hero-card relative overflow-hidden p-5">
              <Zap className="text-accent/15 absolute -top-4 -right-4 size-36" />
              <div className="bg-accent/15 text-accent mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Zap className="size-3.5" /> 50 PLAYERS RUSH
              </div>
              <h2 className="text-2xl font-extrabold">Last one standing</h2>
              <p className="text-muted-foreground mt-1 text-sm">Up to 50 players · 25 seconds each · 2 wrong answers and you're out</p>
              <div className="mt-5 space-y-3">
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  disabled={locked || !!busy}
                  onClick={() => run("rush", async () => go(await joinRush(fb.db, user.uid, profile.username)))}
                >
                  {busy === "rush" ? <Loader2 className="animate-spin" /> : <Users />} Join Rush lobby
                </Button>
                <Button variant="glass" size="lg" className="w-full" disabled={locked || !!busy} onClick={() => openRoomConfig("rush")}>
                  <Plus /> Private Rush room
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Speed Demon Mode */}
            <div className="hero-card relative overflow-hidden p-5 border-destructive/30">
              <Zap className="text-destructive/15 absolute -top-4 -right-4 size-36" />
              <div className="bg-destructive/15 text-destructive mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Zap className="size-3.5" /> SPEED DEMON
              </div>
              <h2 className="text-2xl font-extrabold">Solo Blitz Against Clock</h2>
              <p className="text-muted-foreground mt-1 text-sm">60 seconds · Answer as many as you can · Speed bonus points</p>
              <div className="mt-5">
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  disabled={locked}
                  onClick={() => navigate({ to: "/speed-demon" })}
                >
                  <Zap className="size-4" /> Enter Speed Demon
                </Button>
              </div>
            </div>

            {/* 2v2 Tag Team */}
            <div className="hero-card relative overflow-hidden p-5">
              <Shield className="text-primary/10 absolute -top-4 -right-4 size-36" />
              <div className="bg-primary/15 text-primary mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Shield className="size-3.5" /> 2V2 TAG TEAM
              </div>
              <h2 className="text-2xl font-extrabold">Team up, sync up</h2>
              <p className="text-muted-foreground mt-1 text-sm">Two teams of two · 20 questions · combined score wins</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-warning">
                <Sparkles className="size-3.5" /> Sync bonus when both teammates answer correctly
              </p>
              <div className="mt-5">
                <Button variant="glass" size="lg" className="w-full" disabled={locked || !!busy} onClick={() => openRoomConfig("duo")}>
                  <Plus /> Create 2v2 room
                </Button>
              </div>
            </div>
          </div>

          {/* Join code */}
          <div className="surface-card p-5">
            <h3 className="flex items-center gap-2 font-bold"><KeyRound className="text-primary size-4" /> Join or Spectate with a room code</h3>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                run("code", async () => go(await joinRoomByCode(fb.db, user.uid, profile.username, code)));
              }}
            >
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. K7Q2XP"
                maxLength={6}
                className="tabular h-12 rounded-xl text-lg tracking-[0.3em] uppercase"
              />
              <Button type="submit" size="lg" disabled={locked || code.length < 6 || !!busy}>
                {busy === "code" ? <Loader2 className="animate-spin" /> : <DoorOpen />} Enter Room
              </Button>
            </form>
          </div>
        </TabsContent>

        {/* Tab 2: Live Spectate */}
        <TabsContent value="spectate" className="space-y-4 m-0">
          <div className="surface-card p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 mb-4">
              <div>
                <h3 className="text-lg font-black flex items-center gap-2">
                  <Radio className="size-5 text-warning animate-pulse" /> Live Arena Spectator
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Watch live 1v1 duels, 2v2 Tag Team showdowns, and Rush 50 matches in real time.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-400 animate-ping" />
                  {activeMatches.length} battles currently active
                </div>

                {isAdmin && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs text-destructive border-destructive/40 hover:bg-destructive/10"
                    disabled={busy === "cleaning-stale"}
                    onClick={handleCleanStaleBattles}
                  >
                    {busy === "cleaning-stale" ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                    Clean Stale Battles
                  </Button>
                )}
              </div>
            </div>

            {loadingMatches ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span className="text-sm">Scanning live battles…</span>
              </div>
            ) : activeMatches.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted/60">
                  <Eye className="size-6 text-muted-foreground" />
                </div>
                <h4 className="font-bold text-base">No active battles to spectate right now</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Start a match or create a private room to battle friends, and any active matches will appear here live!
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeMatches.map((m) => {
                  const pIds = m.playerIds || [];
                  const isLive = m.status === "active";
                  const isCountdown = m.status === "countdown";
                  const modeLabel = m.mode === "duo" ? "2v2 Tag Team" : m.mode === "rush" ? "Rush 50" : "1v1 Classic";

                  return (
                    <div
                      key={m.id}
                      className="surface-card rounded-2xl border p-4 flex flex-col justify-between gap-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-primary/10 text-primary text-[11px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {modeLabel}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full",
                              isLive
                                ? "bg-emerald-500/15 text-emerald-400"
                                : isCountdown
                                ? "bg-amber-500/15 text-amber-400"
                                : "bg-primary/15 text-primary"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                isLive ? "bg-emerald-400 animate-pulse" : "bg-primary"
                              )}
                            />
                            {isLive ? `Live · Q${(m.currentIndex ?? 0) + 1}/${m.questionIds?.length || 20}` : isCountdown ? "Starting…" : "In Lobby"}
                          </span>
                        </div>

                        {/* Players preview */}
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {pIds.slice(0, 4).map((id) => (
                              <div key={id} className="flex items-center gap-1 text-xs">
                                <PlayerAvatar name={m.players[id]?.name || "Player"} size={22} />
                                <span className="max-w-[70px] truncate font-medium">{m.players[id]?.name || "Player"}</span>
                              </div>
                            ))}
                            {pIds.length > 4 && (
                              <span className="text-[11px] text-muted-foreground font-semibold">
                                +{pIds.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-warning/50 text-warning hover:bg-warning/10 font-bold"
                          onClick={() => go(m.id)}
                        >
                          <Radio className="size-3.5 mr-1.5 animate-pulse" /> Spectate Match
                        </Button>

                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/15 px-2.5 h-9"
                            title="Admin: Delete this battle permanently"
                            onClick={(e) => handleDeleteBattle(m.id, e)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Searching Matchmaking Dialog */}
      <Dialog open={searching} onOpenChange={(open) => !open && cancelSearch()}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2">
              <Search className="text-primary size-5 animate-pulse" />
              Finding Opponent…
            </DialogTitle>
          </DialogHeader>

          <div className="py-5 space-y-4">
            <div className="relative mx-auto flex size-20 items-center justify-center">
              <div className="border-primary/20 absolute inset-0 animate-ping rounded-full border-2" />
              <div className="bg-primary/10 grid size-16 place-items-center rounded-full">
                <Swords className="text-primary size-8 animate-bounce" />
              </div>
            </div>

            <p className="text-muted-foreground text-sm">
              Scanning for active players in {courses.length ? `${courses.length} selected course(s)` : "all courses"}…
            </p>

            {waited && settings.ringEnabled && (
              <div className="surface-card p-3 space-y-2 animate-in fade-in">
                <p className="text-xs text-muted-foreground">Waiting for a duel?</p>
                <Button
                  variant="hero"
                  size="sm"
                  className="w-full"
                  disabled={busy === "ring"}
                  onClick={() => run("ring", async () => {
                    await ringEveryone(fb.db, user.uid, profile.username, courses);
                    toast.success("Rang all players online! Waiting for someone to accept.");
                  })}
                >
                  <Bell className="size-4 mr-1.5" /> Ring everyone online
                </Button>
              </div>
            )}

            {ghostReady && settings.ghostEnabled && (
              <div className="surface-card p-3 space-y-2 animate-in fade-in border-primary/30">
                <div className="flex items-center justify-center gap-1.5 font-bold text-sm">
                  <Ghost className="text-primary size-4" /> Ghost Rival ready
                </div>
                <p className="text-xs text-muted-foreground">
                  Battle the recorded answers of a real past player right now!
                </p>
                <Button
                  variant="hero"
                  size="sm"
                  className="w-full"
                  onClick={async () => {
                    await cancelSearch();
                    navigate({ to: "/ghost" });
                  }}
                >
                  <Ghost className="size-4 mr-1.5" /> Battle a Ghost Rival
                </Button>
              </div>
            )}
          </div>

          <DialogFooter className="sm:justify-center">
            <Button variant="ghost" onClick={cancelSearch}>
              Cancel search
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Configure Private Room Dialog */}
      <Dialog open={!!configureMode} onOpenChange={(open) => !open && setConfigureMode(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="text-primary size-5" />
              {configureMode === "rush"
                ? "Private Rush 50 Settings"
                : configureMode === "duo"
                ? "Private 2v2 Tag Team Settings"
                : "Private 1v1 Duel Settings"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Course(s)</Label>
              <CourseMultiSelect value={roomCourses} onChange={setRoomCourses} subjects={subjects} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Clock className="size-3.5" /> Seconds per question
                </Label>
                <span className="text-sm font-extrabold tabular text-primary">{roomSec}s</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[10, 15, 20, 25, 30, 45].map((s) => (
                  <Button key={s} type="button" size="sm" variant={roomSec === s ? "default" : "outline"} className="h-8 px-3" onClick={() => setRoomSec(s)}>
                    {s}s
                  </Button>
                ))}
              </div>
              <Input
                type="number"
                min={5}
                max={90}
                value={roomSec}
                onChange={(e) => setRoomSec(Math.max(5, Math.min(90, Number(e.target.value) || 15)))}
                className="tabular"
                placeholder="Custom seconds (5 - 90)"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <HelpCircle className="size-3.5" /> Questions to answer
                </Label>
                <span className="text-sm font-extrabold tabular text-primary">{roomCount} Qs</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[5, 10, 15, 20, 25, 30].map((q) => (
                  <Button key={q} type="button" size="sm" variant={roomCount === q ? "default" : "outline"} className="h-8 px-3" onClick={() => setRoomCount(q)}>
                    {q} Qs
                  </Button>
                ))}
              </div>
              <Input
                type="number"
                min={3}
                max={50}
                value={roomCount}
                onChange={(e) => setRoomCount(Math.max(3, Math.min(50, Number(e.target.value) || 20)))}
                className="tabular"
                placeholder="Custom questions (3 - 50)"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setConfigureMode(null)}>Cancel</Button>
            <Button variant="hero" disabled={busy === "custom-room"} onClick={handleCreateConfiguredRoom}>
              {busy === "custom-room" ? <Loader2 className="animate-spin" /> : <Plus />}
              Create Room & Get Code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Show newly created room code dialog */}
      <Dialog open={!!createdRoom}>
        <DialogContent className="max-w-sm text-center" onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2">
              <KeyRound className="text-primary size-5" /> Private room created
            </DialogTitle>
          </DialogHeader>
          {createdRoom && (
            <div className="space-y-4 py-3">
              <p className="text-muted-foreground text-sm">Share this invite code so your friends can join the room.</p>
              <div className="surface-card tabular rounded-2xl p-4 text-3xl font-black tracking-[0.3em]" aria-label={`Room code ${createdRoom.code}`}>
                {createdRoom.code}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={copyRoomCode}><Copy className="mr-2 size-4" /> Copy code</Button>
                <Button variant="outline" onClick={shareRoomInvite}><Link2 className="mr-2 size-4" /> Invite</Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="hero"
              className="w-full"
              disabled={!createdRoom}
              onClick={() => {
                if (!createdRoom) return;
                const matchId = createdRoom.id;
                setCreatedRoom(null);
                go(matchId);
              }}
            >
              Enter waiting room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

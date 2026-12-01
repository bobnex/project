function BattlesTab() {
  const { fb } = useApp();
  const [matches, setMatches] = useState<Match[]>([]);
  const [filter, setFilter] = useState<"all" | "live" | "completed">("live");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!fb) return;
    return onSnapshot(
      query(collection(fb.db, "matches"), orderBy("createdAt", "desc"), limit(100)),
      (s) => {
        setMatches(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Match, "id">) })));
      },
      () => {}
    );
  }, [fb]);

  async function cancelMatch(id: string) {
    if (!fb) return;
    if (!confirm("Close and abort this battle for all players?")) return;
    try {
      await adminCancelMatch(fb.db, id);
      toast.success("Battle cancelled and closed");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function endMatch(id: string) {
    if (!fb) return;
    if (!confirm("End this battle immediately? Current scores will determine the winner.")) return;
    try {
      await adminEndMatch(fb.db, id);
      toast.success("Battle ended and scores finalized");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function deleteMatch(id: string) {
    if (!fb) return;
    if (!confirm("Delete this match permanently from the database and spectate feed?")) return;
    try {
      await deleteDoc(doc(fb.db, "matches", id));
      toast.success("Match record permanently deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  // Bulk cleanup of stale matches older than 1 hour in waiting/countdown/active
  async function cleanStaleBattles() {
    if (!fb) return;
    if (!confirm("Scan and permanently delete all stale/abandoned battles older than 1 hour?")) return;
    setBusy("stale");
    try {
      const q = query(
        collection(fb.db, "matches"),
        where("status", "in", ["active", "countdown", "waiting"]),
        limit(100)
      );
      const snap = await getDocs(q);
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      let count = 0;
      const promises: Promise<void>[] = [];
      snap.forEach((d) => {
        const data = d.data();
        const createdAt = data.createdAt || 0;
        if (!createdAt || createdAt < oneHourAgo) {
          count++;
          promises.push(deleteDoc(doc(fb.db, "matches", d.id)));
        }
      });
      await Promise.all(promises);
      toast.success(`Deleted ${count} stale battle(s)`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const live = matches.filter((m) => m.status === "waiting" || m.status === "countdown" || m.status === "active");
  const completed = matches.filter((m) => m.status === "completed" || m.status === "cancelled");
  const base = filter === "live" ? live : filter === "completed" ? completed : matches;
  const display = base.filter((m) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const matchId = m.id.toLowerCase();
    const code = (m.code || "").toLowerCase();
    const playerNames = Object.values(m.players || {}).map((p) => (p.name || "").toLowerCase()).join(" ");
    return matchId.includes(q) || code.includes(q) || playerNames.includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={filter === "live" ? "default" : "outline"} onClick={() => setFilter("live")}>
            Live Battles ({live.length})
          </Button>
          <Button size="sm" variant={filter === "completed" ? "default" : "outline"} onClick={() => setFilter("completed")}>
            Completed ({completed.length})
          </Button>
          <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
            All ({matches.length})
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-xs text-destructive border-destructive/40 hover:bg-destructive/10 gap-1.5"
            disabled={busy === "stale"}
            onClick={cleanStaleBattles}
          >
            <Trash2 className="size-3.5" /> Clean Stale Battles
          </Button>
        </div>
      </div>

      <Input
        placeholder="Filter by Room ID, room code, or player name…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md h-9 text-xs"
      />

      {display.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          No battles found matching criteria.
        </div>
      ) : (
        <div className="surface-card divide-y">
          {display.map((m) => {
            const isLive = m.status === "waiting" || m.status === "countdown" || m.status === "active";
            return (
              <div key={m.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{MODE_LABEL[m.mode] || m.mode}</span>
                    <Badge variant={isLive ? "default" : "secondary"} className="text-[10px] capitalize">
                      {m.status}
                    </Badge>
                    {m.code && <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">Code: {m.code}</span>}
                    {m.clanWarId && <Badge variant="outline" className="border-purple-500 text-purple-500 text-[10px]">CLAN WAR</Badge>}
                  </div>

                  <div className="text-xs text-muted-foreground mt-1">
                    Room ID: <span className="font-mono">{m.id}</span> · Players: {m.playerIds?.length ?? 0}/{m.maxPlayers ?? 2}
                  </div>

                  {m.players && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Object.entries(m.players).map(([uid, p]) => (
                        <span key={uid} className="inline-flex items-center gap-1 text-[11px] bg-muted/60 px-2 py-0.5 rounded border border-border/40">
                          <strong>{p.name}</strong>: {p.score} pts ({p.correct}✓ / {p.wrong}✗)
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  {isLive && (
                    <>
                      <Button size="sm" variant="default" onClick={() => endMatch(m.id)} className="gap-1 text-xs bg-amber-600 hover:bg-amber-700">
                        <StopCircle className="size-3.5" /> End Now
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => cancelMatch(m.id)} className="gap-1 text-xs text-destructive hover:bg-destructive/10">
                        <X className="size-3.5" /> Cancel Room
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMatch(m.id)}
                    className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 px-2"
                    title="Permanently delete battle"
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// src/components/game/VoiceChat.tsx
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Firestore } from "firebase/firestore";
import {
  GripVertical,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VoiceSession } from "@/lib/voice-session";
import { clampVoicePosition, MAX_VOICE_BURST_MS } from "@/lib/voice-rules";

type State = "idle" | "joined" | "error";

export function VoiceChat({
  db,
  matchId,
  uid,
  playerIds,
}: {
  db: Firestore;
  matchId: string;
  uid: string;
  playerIds: string[];
}) {
  const [state, setState] = useState<State>("idle");
  const [muted, setMuted] = useState(false);
  const [connectedCount, setConnectedCount] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  const session = useRef<VoiceSession | null>(null);
  const widget = useRef<HTMLDivElement>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);

  const players = useRef(playerIds);
  players.current = playerIds;

  function stop() {
    if (progressInterval.current) clearInterval(progressInterval.current);
    progressInterval.current = null;
    session.current?.stop();
    session.current = null;
    setIsTalking(false);
    setProgress(0);
  }

  useEffect(() => () => stop(), [db, matchId, uid]);

  useEffect(() => {
    session.current?.setPlayers(playerIds);
  }, [playerIds]);

  function place(x: number, y: number) {
    const rect = widget.current?.getBoundingClientRect();
    if (!rect) return;

    setPosition(
      clampVoicePosition(
        x,
        y,
        rect.width,
        rect.height,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }

  useEffect(() => {
    const fit = () => {
      const rect = widget.current?.getBoundingClientRect();
      if (rect) place(rect.left, rect.top);
    };

    const observer = new ResizeObserver(fit);
    if (widget.current) observer.observe(widget.current);
    window.addEventListener("resize", fit);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  async function join() {
    stop();
    setBlocked(false);

    const next = new VoiceSession(
      db,
      matchId,
      uid,
      players.current,
      (count) => {
        if (session.current !== next) return;
        setConnectedCount(count);
      },
      (message) => {
        if (session.current !== next) return;
        stop();
        setState("error");
        toast.error(message);
      },
      () => {
        if (session.current === next) setBlocked(true);
      },
      (speaker) => {
        if (session.current === next) setActiveSpeaker(speaker);
      },
    );

    session.current = next;

    try {
      await next.start();
      if (session.current === next) {
        setState("joined");
      }
    } catch (error) {
      if (session.current !== next) return;
      stop();
      setState("error");

      const name = error instanceof Error ? error.name : "";
      toast.error(
        name === "NotAllowedError"
          ? "Microphone access blocked. Allow it in your browser settings."
          : "Could not initialize voice comms. Check microphone access.",
      );
    }
  }

  function leave() {
    stop();
    setState("idle");
    setMuted(false);
    setBlocked(false);
    setActiveSpeaker(null);
  }

  function toggleMute() {
    const next = !muted;
    session.current?.setMuted(next);
    setMuted(next);
  }

  // Handle Push to Talk (Hold or Tap)
  async function handleStartTalk(e?: React.SyntheticEvent) {
    e?.preventDefault();
    if (!session.current || isTalking) return;

    const started = session.current.startRecording();
    if (started) {
      setIsTalking(true);
      setProgress(0);
      const startTime = Date.now();

      if (progressInterval.current) clearInterval(progressInterval.current);
      progressInterval.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(100, (elapsed / MAX_VOICE_BURST_MS) * 100);
        setProgress(pct);
        if (pct >= 100) {
          void handleEndTalk();
        }
      }, 50);
    }
  }

  async function handleEndTalk(e?: React.SyntheticEvent) {
    e?.preventDefault();
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
    if (!isTalking) return;

    setIsTalking(false);
    setProgress(0);
    if (session.current) {
      await session.current.stopRecording();
    }
  }

  // Draggable logic
  function startDrag(e: PointerEvent<HTMLButtonElement>) {
    const rect = widget.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      left: rect.left,
      top: rect.top,
    };
  }

  function moveDrag(e: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (start) {
      place(start.left + e.clientX - start.x, start.top + e.clientY - start.y);
    }
  }

  function moveKeyboard(e: KeyboardEvent<HTMLButtonElement>) {
    const rect = widget.current?.getBoundingClientRect();
    if (!rect) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;

    e.preventDefault();
    place(
      rect.left + (e.key === "ArrowLeft" ? -24 : e.key === "ArrowRight" ? 24 : 0),
      rect.top + (e.key === "ArrowUp" ? -24 : e.key === "ArrowDown" ? 24 : 0),
    );
  }

  return (
    <div
      ref={widget}
      role="region"
      aria-label="Walkie-talkie voice controls"
      className="surface-card fixed right-4 bottom-24 z-40 flex max-w-[calc(100vw-16px)] items-center gap-1.5 p-2 shadow-2xl backdrop-blur-md transition-all border border-border/60 rounded-xl md:bottom-6"
      style={position ? { left: position.x, top: position.y, right: "auto", bottom: "auto" } : undefined}
    >
      <Button
        size="icon"
        variant="ghost"
        className="size-8 shrink-0 touch-none cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        aria-label="Move comms controls"
        title="Move comms controls"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={moveKeyboard}
      >
        <GripVertical className="size-4" />
      </Button>

      {state !== "joined" ? (
        <Button size="sm" variant="hero" onClick={join} className="gap-2 font-semibold">
          <Radio className="size-4" />
          {state === "error" ? "Retry Comms" : "Turn On Comms"}
        </Button>
      ) : (
        <>
          {/* Active incoming speaker banner */}
          {activeSpeaker ? (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold animate-pulse">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Talking…
            </div>
          ) : (
            <span
              aria-live="polite"
              className="text-muted-foreground flex min-w-0 items-center gap-1.5 px-1 text-xs font-semibold"
            >
              <span
                className={`size-2 shrink-0 rounded-full ${
                  connectedCount > 0 ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {connectedCount > 0 ? `${connectedCount} online` : "Radio ready"}
            </span>
          )}

          {/* Unblock audio tap prompt if browser blocked autoplay */}
          {blocked && (
            <Button
              size="icon"
              variant="glass"
              className="size-8 text-amber-400 border-amber-500/40"
              aria-label="Enable incoming audio"
              title="Incoming audio blocked. Tap to enable."
              onClick={async () => {
                try {
                  await session.current?.resumeAudio();
                  setBlocked(false);
                } catch {
                  toast.error("Tap again to allow audio playback.");
                }
              }}
            >
              <Volume2 className="size-4 animate-bounce" />
            </Button>
          )}

          {/* Walkie Talkie PTT Button */}
          <div className="relative inline-flex items-center">
            {/* Progress indicator border during recording */}
            {isTalking && (
              <div
                className="absolute inset-0 rounded-md border-2 border-primary animate-pulse pointer-events-none"
                style={{ opacity: 0.8 }}
              />
            )}
            <Button
              size="sm"
              variant={isTalking ? "default" : "secondary"}
              className={`select-none touch-none font-bold gap-1.5 transition-all ${
                isTalking
                  ? "bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 scale-105"
                  : "bg-primary/10 hover:bg-primary/20 text-foreground"
              }`}
              onPointerDown={handleStartTalk}
              onPointerUp={handleEndTalk}
              onPointerCancel={handleEndTalk}
              onContextMenu={(e) => e.preventDefault()}
            >
              <Mic className={`size-4 ${isTalking ? "animate-pulse" : ""}`} />
              {isTalking ? `Hold (${Math.ceil((100 - progress) / 16)}s)` : "Hold to Talk"}
            </Button>
          </div>

          {/* Mute speaker button */}
          <Button
            size="icon"
            variant="ghost"
            className="size-8 text-muted-foreground hover:text-foreground"
            aria-label={muted ? "Unmute speaker" : "Mute speaker"}
            title={muted ? "Unmute speaker" : "Mute speaker"}
            onClick={toggleMute}
          >
            {muted ? <VolumeX className="size-4 text-rose-400" /> : <Volume2 className="size-4" />}
          </Button>

          {/* Disconnect from voice comms */}
          <Button
            size="icon"
            variant="ghost"
            className="size-8 text-muted-foreground hover:text-destructive"
            aria-label="Leave voice comms"
            title="Leave voice comms"
            onClick={leave}
          >
            <PhoneOff className="size-4" />
          </Button>
        </>
      )}
    </div>
  );
}

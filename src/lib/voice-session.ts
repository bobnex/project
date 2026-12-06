// src/lib/voice-session.ts
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  type Firestore,
} from "firebase/firestore";
import {
  MAX_VOICE_BURST_MS,
  VOICE_BURST_EXPIRATION_MS,
  voicePeers,
} from "./voice-rules";

/** Synthesized walkie-talkie radio chirp using Web Audio (no external audio files required) */
function playRadioTone(kind: "start" | "end") {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "start") {
      // High chirping radio open burst
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.09);
    } else {
      // Crisp radio squelch close tone
      osc.type = "sine";
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    }
  } catch {
    // Autoplay restrictions or background tab
  }
}

/** Detects the best supported browser audio mime type */
function getPreferredAudioMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported?.(mime)) {
      return mime;
    }
  }
  return "";
}

export type VoiceSessionStatus = "idle" | "ready" | "recording" | "transmitting" | "incoming";

/**
 * Robust Push-to-Talk Walkie-Talkie session.
 * Zero WebRTC. 100% free and reliable across all cellular networks, VPNs, and mobile firewalls.
 */
export class VoiceSession {
  private sid = crypto.randomUUID();
  private stopped = false;
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private recordChunks: Blob[] = [];
  private recordingStartTime = 0;
  private recordTimeout: ReturnType<typeof setTimeout> | null = null;
  private offPresence: (() => void) | null = null;
  private offBursts: (() => void) | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private playerIds: string[];
  private members: { uid: string; sid: string; at: number }[] = [];
  private playedBurstIds = new Set<string>();
  private muted = false;
  private currentAudioElement: HTMLAudioElement | null = null;
  private startedAt = Date.now();

  constructor(
    private db: Firestore,
    private matchId: string,
    private uid: string,
    playerIds: string[],
    private onUpdate: (connected: number, total: number) => void,
    private onFail: (message: string) => void,
    private onPlaybackBlocked: () => void,
    private onSpeakerChange?: (speakerUid: string | null) => void,
  ) {
    this.playerIds = playerIds;
  }

  private memberRef() {
    return doc(this.db, "matches", this.matchId, "rtc", `member_${this.uid}_${this.sid}`);
  }

  async start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      throw new Error("Voice recording is not supported in this browser.");
    }

    // Acquire mic access
    const local = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });

    if (this.stopped) {
      local.getTracks().forEach((t) => t.stop());
      return;
    }

    this.stream = local;
    local.getAudioTracks().forEach((track) => {
      track.onended = () => this.onFail("Microphone disconnected. Rejoin comms.");
    });

    // Announce walkie-talkie presence
    await this.publishPresence();

    if (this.stopped) {
      await deleteDoc(this.memberRef()).catch(() => {});
      return;
    }

    // Listen to online players in this match
    this.offPresence = onSnapshot(
      collection(this.db, "matches", this.matchId, "rtc"),
      (snapshot) => {
        this.members = snapshot.docs
          .filter((item) => item.data().kind === "member")
          .map((item) => item.data() as { uid: string; sid: string; at: number });
        this.syncPresence();
      },
      () => this.onFail("Comms connection failed. Check room access."),
    );

    // Listen to incoming voice bursts
    this.offBursts = onSnapshot(
      collection(this.db, "matches", this.matchId, "voice_bursts"),
      (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const data = change.doc.data() as {
              uid: string;
              audio: string;
              at: number;
              durationMs?: number;
            };

            const isRecent = data.at > this.startedAt - 5_000 && data.at > Date.now() - VOICE_BURST_EXPIRATION_MS;
            const isFromPeer = data.uid !== this.uid && this.playerIds.includes(data.uid);

            if (isRecent && isFromPeer && !this.playedBurstIds.has(change.doc.id)) {
              this.playedBurstIds.add(change.doc.id);
              if (!this.muted) {
                void this.playIncomingBurst(data.uid, data.audio);
              }
            }
          }
        });
      },
      () => {},
    );

    // Keep presence alive
    this.heartbeat = setInterval(() => {
      void this.publishPresence().catch(() => {});
      this.syncPresence();
    }, 15_000);
  }

  private publishPresence() {
    return setDoc(this.memberRef(), {
      kind: "member",
      uid: this.uid,
      sid: this.sid,
      at: Date.now(),
    });
  }

  private syncPresence() {
    if (this.stopped) return;
    const active = voicePeers(this.uid, this.playerIds, this.members, Date.now());
    this.onUpdate(active.length, this.playerIds.length - 1);
  }

  setPlayers(ids: string[]) {
    this.playerIds = ids;
    if (!ids.includes(this.uid)) this.stop();
    else this.syncPresence();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted && this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.onSpeakerChange?.(null);
    }
  }

  isRecording(): boolean {
    return this.recorder?.state === "recording";
  }

  /** Start recording push-to-talk voice burst */
  startRecording(): boolean {
    if (this.stopped || !this.stream || this.isRecording()) return false;

    try {
      playRadioTone("start");
      const mimeType = getPreferredAudioMimeType();
      const options: MediaRecorderOptions = {
        audioBitsPerSecond: 24_000, // 24 kbps produces clear voice at ~3 KB per second
      };
      if (mimeType) options.mimeType = mimeType;

      this.recorder = new MediaRecorder(this.stream, options);
      this.recordChunks = [];
      this.recordingStartTime = Date.now();

      this.recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          this.recordChunks.push(e.data);
        }
      };

      this.recorder.start(250); // collect chunks every 250ms

      // Cap burst duration automatically to prevent excessive sizes
      this.recordTimeout = setTimeout(() => {
        if (this.isRecording()) {
          void this.stopRecording();
        }
      }, MAX_VOICE_BURST_MS);

      return true;
    } catch {
      this.onFail("Could not activate microphone for voice burst.");
      return false;
    }
  }

  /** Finish recording and transmit audio burst via Firestore */
  async stopRecording(): Promise<void> {
    if (this.recordTimeout) {
      clearTimeout(this.recordTimeout);
      this.recordTimeout = null;
    }

    if (!this.recorder || this.recorder.state !== "recording") {
      return;
    }

    playRadioTone("end");

    return new Promise((resolve) => {
      if (!this.recorder) return resolve();

      this.recorder.onstop = async () => {
        const duration = Date.now() - this.recordingStartTime;
        // Ignore accidental micro-taps under 350ms
        if (duration >= 350 && this.recordChunks.length > 0) {
          const blobType = this.recorder?.mimeType || "audio/webm";
          const audioBlob = new Blob(this.recordChunks, { type: blobType });

          try {
            const base64 = await this.blobToBase64(audioBlob);
            await addDoc(collection(this.db, "matches", this.matchId, "voice_bursts"), {
              uid: this.uid,
              sid: this.sid,
              audio: base64,
              mimeType: blobType,
              durationMs: duration,
              at: Date.now(),
            });
          } catch {
            this.onFail("Failed to send voice message. Try again.");
          }
        }
        this.recordChunks = [];
        this.recorder = null;
        resolve();
      };

      try {
        this.recorder.stop();
      } catch {
        resolve();
      }
    });
  }

  /** Plays an incoming voice message with radio sfx */
  private async playIncomingBurst(speakerUid: string, audioDataUrl: string) {
    try {
      playRadioTone("start");

      if (this.currentAudioElement) {
        this.currentAudioElement.pause();
        this.currentAudioElement = null;
      }

      const audio = new Audio(audioDataUrl);
      this.currentAudioElement = audio;
      this.onSpeakerChange?.(speakerUid);

      audio.onended = () => {
        playRadioTone("end");
        this.onSpeakerChange?.(null);
        if (this.currentAudioElement === audio) {
          this.currentAudioElement = null;
        }
      };

      audio.onerror = () => {
        this.onSpeakerChange?.(null);
      };

      await audio.play();
    } catch {
      // Browser blocked autoplay without direct user gesture
      this.onSpeakerChange?.(null);
      this.onPlaybackBlocked();
    }
  }

  async resumeAudio() {
    if (this.currentAudioElement) {
      await this.currentAudioElement.play();
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Failed to encode audio"));
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  stop() {
    this.stopped = true;

    if (this.recordTimeout) clearTimeout(this.recordTimeout);
    if (this.heartbeat) clearInterval(this.heartbeat);

    if (this.isRecording()) {
      try {
        this.recorder?.stop();
      } catch {}
    }
    this.recorder = null;

    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }

    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }

    this.offPresence?.();
    this.offBursts?.();
    this.onSpeakerChange?.(null);

    void deleteDoc(this.memberRef()).catch(() => {});
  }
}

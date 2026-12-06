// src/test/voice-session.test.ts
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Firestore } from "firebase/firestore";

const store = vi.hoisted(() => ({
  setDoc: vi.fn().mockResolvedValue(undefined),
  deleteDoc: vi.fn().mockResolvedValue(undefined),
  addDoc: vi.fn().mockResolvedValue({ id: "burst_1" }),
  listeners: [] as { ref: string; fn: (s: unknown) => void }[],
}));

vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...parts: string[]) => parts.join("/"),
  collection: (_db: unknown, ...parts: string[]) => parts.join("/"),
  setDoc: store.setDoc,
  deleteDoc: store.deleteDoc,
  addDoc: store.addDoc,
  onSnapshot: (ref: string, fn: (s: unknown) => void) => {
    store.listeners.push({ ref, fn });
    return vi.fn();
  },
}));

import { VoiceSession } from "@/lib/voice-session";

const tracks: { stop: ReturnType<typeof vi.fn>; enabled: boolean; onended: unknown }[] = [];

class FakeMediaRecorder {
  state: "inactive" | "recording" = "inactive";
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  mimeType = "audio/webm";

  start() {
    this.state = "recording";
  }

  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["dummy audio data"], { type: "audio/webm" }) });
    this.onstop?.();
  }

  static isTypeSupported() {
    return true;
  }
}

function setup(getUserMedia?: () => Promise<unknown>) {
  const track = { stop: vi.fn(), enabled: true, onended: null as unknown };
  tracks.push(track);
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };

  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: getUserMedia ?? vi.fn().mockResolvedValue(stream) },
  });

  vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
  vi.stubGlobal("crypto", { randomUUID: () => `session-${tracks.length}` });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

  return { track, stream };
}

const db = {} as Firestore;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  store.listeners.length = 0;
  tracks.length = 0;
  vi.clearAllMocks();
});

describe("voice session recovery and comms", () => {
  it("releases microphone access and removes presence on stop", async () => {
    const { track } = setup();
    const session = new VoiceSession(db, "match1", "userA", ["userA", "userB"], vi.fn(), vi.fn(), vi.fn());

    await session.start();
    expect(store.setDoc).toHaveBeenCalled();

    session.stop();
    expect(track.stop).toHaveBeenCalledOnce();
    expect(store.deleteDoc).toHaveBeenCalled();
  });

  it("records and transmits audio burst when user holds talk", async () => {
    setup();
    const session = new VoiceSession(db, "match1", "userA", ["userA", "userB"], vi.fn(), vi.fn(), vi.fn());

    await session.start();
    const started = session.startRecording();
    expect(started).toBe(true);
    expect(session.isRecording()).toBe(true);

    await session.stopRecording();
    expect(session.isRecording()).toBe(false);

    session.stop();
  });
});

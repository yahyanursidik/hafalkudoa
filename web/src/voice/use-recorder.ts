import { useCallback, useEffect, useRef, useState } from "react";

import { dayKey } from "../content/progress.js";
import { decodeAudio } from "./voice-audio.js";
import { saveRecording } from "./voice-store.js";

/** Long enough for the longest doa read slowly, short enough to spare the device. */
export const longestRecording = 240;

export type RecorderState =
  | { readonly status: "siap" }
  | { readonly status: "meminta" }
  | { readonly status: "merekam"; readonly part: number; readonly seconds: number }
  | { readonly status: "menyimpan" }
  | { readonly status: "tersimpan" }
  | { readonly status: "gagal"; readonly message: string };

const formats = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"];

function messageFor(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Mikrofon belum diizinkan. Izinkan mikrofon untuk alamat ini di pengaturan browser, lalu coba lagi.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "Mikrofon tidak ditemukan di perangkat ini.";
  }
  if (name === "NotReadableError") {
    return "Mikrofon sedang dipakai aplikasi lain. Tutup dulu aplikasi itu, lalu coba lagi.";
  }
  if (name === "QuotaExceededError") {
    return "Penyimpanan perangkat penuh, jadi rekaman tidak tersimpan. Hapus beberapa rekaman lama, lalu coba lagi.";
  }
  return "Rekaman belum berhasil. Coba sekali lagi.";
}

export function canRecord(): boolean {
  return typeof MediaRecorder !== "undefined" && typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

type Session = {
  readonly recorder: MediaRecorder;
  readonly stream: MediaStream;
  readonly startedAt: number;
  readonly marks: number[];
  isCancelled: boolean;
};

export type Recorder = {
  readonly state: RecorderState;
  readonly start: () => void;
  /** Marks that the voice moved on to the next part. */
  readonly nextPart: () => void;
  readonly finish: () => void;
  readonly cancel: () => void;
};

export function useRecorder(duaId: string): Recorder {
  const [state, setState] = useState<RecorderState>({ status: "siap" });
  const session = useRef<Session | undefined>(undefined);
  const isMounted = useRef(true);

  const release = useCallback(() => {
    session.current?.stream.getTracks().forEach((track) => track.stop());
    session.current = undefined;
  }, []);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (session.current) {
        session.current.isCancelled = true;
        session.current.recorder.stop();
      }
      release();
    };
  }, [release]);

  const keep = useCallback(
    async (finished: Session, pieces: readonly Blob[]) => {
      const blob = new Blob([...pieces], { type: finished.recorder.mimeType });
      const audio = await blob.arrayBuffer();
      const { duration } = await decodeAudio(audio);
      await saveRecording({
        duaId,
        audio,
        mimeType: blob.type,
        marks: finished.marks.filter((mark) => mark < duration),
        duration,
        recordedOn: dayKey(new Date()),
      });
    },
    [duaId],
  );

  const begin = useCallback(async () => {
    if (!canRecord()) {
      setState({
        status: "gagal",
        message: "Browser ini tidak bisa merekam. Buka aplikasi lewat alamat https di browser versi terbaru.",
      });
      return;
    }
    setState({ status: "meminta" });
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { autoGainControl: true, echoCancellation: true, noiseSuppression: true },
    });
    if (!isMounted.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const mimeType = formats.find((format) => MediaRecorder.isTypeSupported(format));
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const pieces: Blob[] = [];
    const current: Session = { recorder, stream, startedAt: performance.now(), marks: [0], isCancelled: false };
    session.current = current;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        pieces.push(event.data);
      }
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (session.current === current) {
        session.current = undefined;
      }
      if (current.isCancelled) {
        return;
      }
      setState({ status: "menyimpan" });
      keep(current, pieces)
        .then(() => setState({ status: "tersimpan" }))
        .catch((error: unknown) => setState({ status: "gagal", message: messageFor(error) }));
    };
    recorder.start();
    setState({ status: "merekam", part: 0, seconds: 0 });
  }, [keep]);

  const start = useCallback(() => {
    void begin().catch((error: unknown) => {
      release();
      setState({ status: "gagal", message: messageFor(error) });
    });
  }, [begin, release]);

  const nextPart = useCallback(() => {
    const current = session.current;
    if (!current) {
      return;
    }
    const seconds = (performance.now() - current.startedAt) / 1000;
    if (seconds <= (current.marks.at(-1) ?? 0)) {
      return;
    }
    current.marks.push(seconds);
    setState((held) => (held.status === "merekam" ? { ...held, part: current.marks.length - 1 } : held));
  }, []);

  const finish = useCallback(() => {
    if (session.current?.recorder.state === "recording") {
      session.current.recorder.stop();
    }
  }, []);

  const cancel = useCallback(() => {
    if (session.current) {
      session.current.isCancelled = true;
      session.current.recorder.stop();
    }
    release();
    setState({ status: "siap" });
  }, [release]);

  const isRecording = state.status === "merekam";
  useEffect(() => {
    if (!isRecording) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      const startedAt = session.current?.startedAt;
      if (startedAt === undefined) {
        return;
      }
      const seconds = Math.floor((performance.now() - startedAt) / 1000);
      setState((held) => (held.status === "merekam" && held.seconds !== seconds ? { ...held, seconds } : held));
      if (seconds >= longestRecording) {
        finish();
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [finish, isRecording]);

  return { state, start, nextPart, finish, cancel };
}

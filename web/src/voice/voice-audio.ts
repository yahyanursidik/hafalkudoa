/**
 * Playing a recording from the exact moment a part begins.
 *
 * Decoded audio is used instead of an <audio> element because recordings made
 * in the browser often carry no length and cannot be jumped through reliably.
 */
let context: AudioContext | undefined;

function audioContext(): AudioContext {
  context ??= new AudioContext();
  return context;
}

/** iPhones mute web audio with the ring switch unless it is declared as playback. */
function playThroughSilentSwitch(): void {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) {
    session.type = "playback";
  }
}

/** Browsers only let sound start during a tap, so this comes before anything that has to be waited for. */
export function wakeAudio(): void {
  playThroughSilentSwitch();
  const output = audioContext();
  if (output.state !== "running") {
    void output.resume().catch(() => undefined);
  }
}

export async function decodeAudio(audio: ArrayBuffer): Promise<AudioBuffer> {
  // Decoding takes the buffer away from its owner, so it gets its own copy.
  return audioContext().decodeAudioData(audio.slice(0));
}

export type Playback = {
  /** Seconds into the recording. */
  readonly position: () => number;
  readonly stop: () => void;
};

export async function playAudio(
  buffer: AudioBuffer,
  range: { readonly from: number; readonly to: number },
  onEnd: () => void,
): Promise<Playback> {
  const output = audioContext();
  if (output.state !== "running") {
    await output.resume();
  }
  const source = output.createBufferSource();
  source.buffer = buffer;
  source.connect(output.destination);
  const startedAt = output.currentTime;
  let isStopped = false;
  source.onended = () => {
    if (!isStopped) {
      isStopped = true;
      onEnd();
    }
  };
  source.start(0, range.from, Math.max(0.05, range.to - range.from));
  return {
    position: () => range.from + (output.currentTime - startedAt),
    stop: () => {
      if (!isStopped) {
        isStopped = true;
        source.stop();
      }
    },
  };
}

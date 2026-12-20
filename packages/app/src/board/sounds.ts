export type SoundKind = "move" | "capture" | "check" | "castle" | "gameEnd" | "promote";

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      context = new Ctor();
    } catch {
      return null;
    }
  }
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  return context;
}

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  duration: number;
  type?: OscillatorType;
  gain: number;
  delay?: number;
}

function playTone(ctx: AudioContext, options: ToneOptions): void {
  const start = ctx.currentTime + (options.delay ?? 0);
  const end = start + options.duration;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = options.type ?? "sine";
  oscillator.frequency.setValueAtTime(options.frequency, start);
  if (options.endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.endFrequency),
      end,
    );
  }
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, options.gain), start + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

/**
 * Plays a short synthesized sound. All sounds are generated with WebAudio,
 * so there are no audio files and no third-party licenses.
 */
export function playSound(kind: SoundKind, volume: number): void {
  const level = Math.max(0, Math.min(1, volume));
  if (level <= 0.001) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    switch (kind) {
      case "move":
        playTone(ctx, { frequency: 560, endFrequency: 300, duration: 0.07, type: "triangle", gain: 0.32 * level });
        break;
      case "capture":
        playTone(ctx, { frequency: 280, endFrequency: 130, duration: 0.11, type: "square", gain: 0.2 * level });
        playTone(ctx, { frequency: 720, endFrequency: 260, duration: 0.05, type: "triangle", gain: 0.28 * level });
        break;
      case "castle":
        playTone(ctx, { frequency: 520, endFrequency: 320, duration: 0.06, type: "triangle", gain: 0.28 * level });
        playTone(ctx, { frequency: 560, endFrequency: 330, duration: 0.06, type: "triangle", gain: 0.28 * level, delay: 0.08 });
        break;
      case "check":
        playTone(ctx, { frequency: 880, duration: 0.09, type: "sine", gain: 0.24 * level });
        playTone(ctx, { frequency: 1175, duration: 0.12, type: "sine", gain: 0.24 * level, delay: 0.09 });
        break;
      case "promote":
        playTone(ctx, { frequency: 523, duration: 0.08, type: "sine", gain: 0.24 * level });
        playTone(ctx, { frequency: 784, duration: 0.12, type: "sine", gain: 0.24 * level, delay: 0.07 });
        break;
      case "gameEnd":
        playTone(ctx, { frequency: 523, duration: 0.14, type: "sine", gain: 0.24 * level });
        playTone(ctx, { frequency: 659, duration: 0.14, type: "sine", gain: 0.24 * level, delay: 0.13 });
        playTone(ctx, { frequency: 784, duration: 0.24, type: "sine", gain: 0.24 * level, delay: 0.26 });
        break;
    }
  } catch {
    // Audio is optional; ignore playback errors.
  }
}

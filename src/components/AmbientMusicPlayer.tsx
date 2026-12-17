import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface AmbientMusicPlayerProps {
  musicUrl: string;
  musicTitle: string;
  enabled: boolean;
}

// Peaceful pentatonic acoustic chime frequencies (Persian-inspired warm D minor / Bayat contour)
const MELODY_NOTES = [293.66, 329.63, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66];

export function AmbientMusicPlayer({ musicUrl, musicTitle, enabled }: AmbientMusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      audioCtxRef.current.suspend().catch(() => {});
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!enabled) {
      stopAll();
    }
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [enabled, musicUrl]);

  if (!enabled) return null;

  const playSoftNote = (ctx: AudioContext, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.2);
  };

  const togglePlayback = async () => {
    if (isPlaying) {
      stopAll();
      return;
    }

    if (musicUrl) {
      try {
        if (!audioRef.current || audioRef.current.src !== new URL(musicUrl, window.location.origin).href) {
          audioRef.current = new Audio(musicUrl);
          audioRef.current.loop = true;
          audioRef.current.volume = 0.35;
        }
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    // Built-in gentle Web Audio API melody played strictly after explicit user click
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }

    const ctx = audioCtxRef.current;
    playSoftNote(ctx, MELODY_NOTES[stepRef.current % MELODY_NOTES.length]!);
    stepRef.current += 1;

    intervalRef.current = window.setInterval(() => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        playSoftNote(audioCtxRef.current, MELODY_NOTES[stepRef.current % MELODY_NOTES.length]!);
        stepRef.current += 1;
      }
    }, 1700);

    setIsPlaying(true);
  };

  return (
    <button
      type="button"
      onClick={togglePlayback}
      title={musicTitle}
      aria-label={isPlaying ? 'توقف موسیقی پس‌زمینه' : 'پخش موسیقی پس‌زمینه'}
      className={`fixed bottom-4 left-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium shadow-md transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
        isPlaying
          ? 'bg-[#0B192C] text-amber-300 border-amber-400/50 hover:bg-[#132948]'
          : 'bg-white/95 text-slate-700 border-slate-200 hover:border-[#1E40AF] hover:text-[#1E40AF]'
      }`}
    >
      {isPlaying ? <Volume2 className="w-4 h-4 shrink-0" /> : <VolumeX className="w-4 h-4 shrink-0" />}
      <span>{isPlaying ? 'قطع موسیقی' : 'آوای مدرسه'}</span>
    </button>
  );
}

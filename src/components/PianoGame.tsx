import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Music, Volume2, VolumeX, Play, Square, RotateCcw,
  Sparkles, Circle, Headphones, Check, Award, ChevronLeft, ChevronRight,
  Eye, Star
} from 'lucide-react';
import { soundFx } from '../utils/audioEffects';

interface PianoGameProps {
  daughterName?: string;
  soundEnabled?: boolean;
  onScore?: (points: number) => void;
  compactHeader?: boolean;
}

type InstrumentType = 'piano' | 'xylophone' | 'musicbox' | 'organ';
type PianoMode = 'free' | 'learn' | 'ear';
type LabelMode = 'solfege' | 'letters' | 'keys';

interface NoteDef {
  id: string;
  name: string;     // C4
  solfege: string;  // Do
  turkishName: string;
  midi: number;
  isBlack: boolean;
  keyHint: string;  // Physical keyboard key
  color: string;    // Rainbow accent color
  whiteIndex: number; // Position among white keys (for black key offset calculation)
}

const BASE_NOTES: NoteDef[] = [
  { id: 'C4',  name: 'C4',  solfege: 'Do',  turkishName: 'Kalın Do', midi: 60, isBlack: false, keyHint: 'A', color: '#EF4444', whiteIndex: 0 },
  { id: 'C#4', name: 'C#4', solfege: 'Do#', turkishName: 'Do Diyez', midi: 61, isBlack: true,  keyHint: 'W', color: '#1E293B', whiteIndex: 0 },
  { id: 'D4',  name: 'D4',  solfege: 'Re',  turkishName: 'Re',       midi: 62, isBlack: false, keyHint: 'S', color: '#F97316', whiteIndex: 1 },
  { id: 'D#4', name: 'D#4', solfege: 'Re#', turkishName: 'Re Diyez', midi: 63, isBlack: true,  keyHint: 'E', color: '#1E293B', whiteIndex: 1 },
  { id: 'E4',  name: 'E4',  solfege: 'Mi',  turkishName: 'Mi',       midi: 64, isBlack: false, keyHint: 'D', color: '#EAB308', whiteIndex: 2 },
  { id: 'F4',  name: 'F4',  solfege: 'Fa',  turkishName: 'Fa',       midi: 65, isBlack: false, keyHint: 'F', color: '#22C55E', whiteIndex: 3 },
  { id: 'F#4', name: 'F#4', solfege: 'Fa#', turkishName: 'Fa Diyez', midi: 66, isBlack: true,  keyHint: 'T', color: '#1E293B', whiteIndex: 3 },
  { id: 'G4',  name: 'G4',  solfege: 'Sol', turkishName: 'Sol',      midi: 67, isBlack: false, keyHint: 'G', color: '#0EA5E9', whiteIndex: 4 },
  { id: 'G#4', name: 'G#4', solfege: 'Sol#',turkishName: 'Sol Diyez',midi: 68, isBlack: true,  keyHint: 'Y', color: '#1E293B', whiteIndex: 4 },
  { id: 'A4',  name: 'A4',  solfege: 'La',  turkishName: 'La',       midi: 69, isBlack: false, keyHint: 'H', color: '#6366F1', whiteIndex: 5 },
  { id: 'A#4', name: 'A#4', solfege: 'La#', turkishName: 'La Diyez', midi: 70, isBlack: true,  keyHint: 'U', color: '#1E293B', whiteIndex: 5 },
  { id: 'B4',  name: 'B4',  solfege: 'Si',  turkishName: 'Si',       midi: 71, isBlack: false, keyHint: 'J', color: '#A855F7', whiteIndex: 6 },
  { id: 'C5',  name: 'C5',  solfege: 'Do²', turkishName: 'İnce Do',  midi: 72, isBlack: false, keyHint: 'K', color: '#EC4899', whiteIndex: 7 },
  { id: 'C#5', name: 'C#5', solfege: 'Do#', turkishName: 'İnce Do#', midi: 73, isBlack: true,  keyHint: 'O', color: '#1E293B', whiteIndex: 7 },
  { id: 'D5',  name: 'D5',  solfege: 'Re²', turkishName: 'İnce Re',  midi: 74, isBlack: false, keyHint: 'L', color: '#F43F5E', whiteIndex: 8 },
  { id: 'D#5', name: 'D#5', solfege: 'Re#', turkishName: 'İnce Re#', midi: 75, isBlack: true,  keyHint: 'P', color: '#1E293B', whiteIndex: 8 },
  { id: 'E5',  name: 'E5',  solfege: 'Mi²', turkishName: 'İnce Mi',  midi: 76, isBlack: false, keyHint: ';', color: '#F59E0B', whiteIndex: 9 },
];

const WHITE_NOTES = BASE_NOTES.filter(n => !n.isBlack);
const BLACK_NOTES = BASE_NOTES.filter(n => n.isBlack);

interface SongStep {
  noteId: string;
  durationMs: number;
}

interface SongDef {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  steps: SongStep[];
}

const SONGS: SongDef[] = [
  {
    id: 'twinkle',
    title: 'Parla Küçük Yıldız',
    emoji: '⭐',
    subtitle: 'Klasik Ninni',
    steps: [
      { noteId: 'C4', durationMs: 420 }, { noteId: 'C4', durationMs: 420 },
      { noteId: 'G4', durationMs: 420 }, { noteId: 'G4', durationMs: 420 },
      { noteId: 'A4', durationMs: 420 }, { noteId: 'A4', durationMs: 420 },
      { noteId: 'G4', durationMs: 760 },
      { noteId: 'F4', durationMs: 420 }, { noteId: 'F4', durationMs: 420 },
      { noteId: 'E4', durationMs: 420 }, { noteId: 'E4', durationMs: 420 },
      { noteId: 'D4', durationMs: 420 }, { noteId: 'D4', durationMs: 420 },
      { noteId: 'C4', durationMs: 760 },
    ],
  },
  {
    id: 'birthday',
    title: 'İyi Ki Doğdun',
    emoji: '🎂',
    subtitle: 'Kutlama Şarkısı',
    steps: [
      { noteId: 'C4', durationMs: 320 }, { noteId: 'C4', durationMs: 260 },
      { noteId: 'D4', durationMs: 520 }, { noteId: 'C4', durationMs: 520 },
      { noteId: 'F4', durationMs: 520 }, { noteId: 'E4', durationMs: 800 },
      { noteId: 'C4', durationMs: 320 }, { noteId: 'C4', durationMs: 260 },
      { noteId: 'D4', durationMs: 520 }, { noteId: 'C4', durationMs: 520 },
      { noteId: 'G4', durationMs: 520 }, { noteId: 'F4', durationMs: 800 },
      { noteId: 'C4', durationMs: 320 }, { noteId: 'C4', durationMs: 260 },
      { noteId: 'C5', durationMs: 520 }, { noteId: 'A4', durationMs: 520 },
      { noteId: 'F4', durationMs: 520 }, { noteId: 'E4', durationMs: 520 },
      { noteId: 'D4', durationMs: 760 },
    ],
  },
  {
    id: 'frog',
    title: 'Küçük Kurbağa',
    emoji: '🐸',
    subtitle: 'Neşeli Çocuk Şarkısı',
    steps: [
      { noteId: 'C4', durationMs: 380 }, { noteId: 'D4', durationMs: 380 },
      { noteId: 'E4', durationMs: 380 }, { noteId: 'C4', durationMs: 380 },
      { noteId: 'C4', durationMs: 380 }, { noteId: 'D4', durationMs: 380 },
      { noteId: 'E4', durationMs: 380 }, { noteId: 'C4', durationMs: 380 },
      { noteId: 'E4', durationMs: 380 }, { noteId: 'F4', durationMs: 380 },
      { noteId: 'G4', durationMs: 700 },
      { noteId: 'E4', durationMs: 380 }, { noteId: 'F4', durationMs: 380 },
      { noteId: 'G4', durationMs: 700 },
    ],
  },
  {
    id: 'lamb',
    title: 'Küçük Kuzu',
    emoji: '🐑',
    subtitle: 'Kolay Başlangıç',
    steps: [
      { noteId: 'E4', durationMs: 400 }, { noteId: 'D4', durationMs: 400 },
      { noteId: 'C4', durationMs: 400 }, { noteId: 'D4', durationMs: 400 },
      { noteId: 'E4', durationMs: 400 }, { noteId: 'E4', durationMs: 400 },
      { noteId: 'E4', durationMs: 720 },
      { noteId: 'D4', durationMs: 400 }, { noteId: 'D4', durationMs: 400 },
      { noteId: 'D4', durationMs: 720 },
      { noteId: 'E4', durationMs: 400 }, { noteId: 'G4', durationMs: 400 },
      { noteId: 'G4', durationMs: 720 },
    ],
  },
  {
    id: 'ode',
    title: 'Neşeye Övgü',
    emoji: '🎼',
    subtitle: 'Beethoven Melodisi',
    steps: [
      { noteId: 'E4', durationMs: 380 }, { noteId: 'E4', durationMs: 380 },
      { noteId: 'F4', durationMs: 380 }, { noteId: 'G4', durationMs: 380 },
      { noteId: 'G4', durationMs: 380 }, { noteId: 'F4', durationMs: 380 },
      { noteId: 'E4', durationMs: 380 }, { noteId: 'D4', durationMs: 380 },
      { noteId: 'C4', durationMs: 380 }, { noteId: 'C4', durationMs: 380 },
      { noteId: 'D4', durationMs: 380 }, { noteId: 'E4', durationMs: 380 },
      { noteId: 'E4', durationMs: 540 }, { noteId: 'D4', durationMs: 260 },
      { noteId: 'D4', durationMs: 720 },
    ],
  },
  {
    id: 'alibaba',
    title: 'Ali Baba Çiftliği',
    emoji: '🐮',
    subtitle: 'Ritimli Melodi',
    steps: [
      { noteId: 'G4', durationMs: 360 }, { noteId: 'G4', durationMs: 360 },
      { noteId: 'G4', durationMs: 360 }, { noteId: 'D4', durationMs: 360 },
      { noteId: 'E4', durationMs: 360 }, { noteId: 'E4', durationMs: 360 },
      { noteId: 'D4', durationMs: 680 },
      { noteId: 'B4', durationMs: 360 }, { noteId: 'B4', durationMs: 360 },
      { noteId: 'A4', durationMs: 360 }, { noteId: 'A4', durationMs: 360 },
      { noteId: 'G4', durationMs: 720 },
    ],
  },
];

const INSTRUMENTS: { id: InstrumentType; label: string; emoji: string }[] = [
  { id: 'piano', label: 'Piyano', emoji: '🎹' },
  { id: 'xylophone', label: 'Ksilofon', emoji: '🪵' },
  { id: 'musicbox', label: 'Müzik Kutusu', emoji: '🔔' },
  { id: 'organ', label: 'Neşeli Org', emoji: '🎶' },
];

function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface FloatingParticle {
  id: number;
  noteId: string;
  symbol: string;
  color: string;
  leftPercent: number;
}

interface RecordedEvent {
  noteId: string;
  offsetMs: number;
}

export const PianoGame: React.FC<PianoGameProps> = ({
  daughterName = 'Nisan',
  soundEnabled: externalSound = true,
  onScore,
}) => {
  const [localSound, setLocalSound] = useState<boolean>(externalSound);
  const [instrument, setInstrument] = useState<InstrumentType>('piano');
  const [mode, setMode] = useState<PianoMode>('free');
  const [octaveShift, setOctaveShift] = useState<number>(0); // -1, 0, +1
  const [sustain, setSustain] = useState<boolean>(true);
  const [rainbowKeys, setRainbowKeys] = useState<boolean>(true);
  const [labelMode, setLabelMode] = useState<LabelMode>('solfege');

  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [lastPlayedText, setLastPlayedText] = useState<string>('Bir tuşa dokun veya klavyeden A-L tuşlarına bas!');
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const particleIdRef = useRef(0);

  // Song learning state
  const [selectedSongId, setSelectedSongId] = useState<string>('twinkle');
  const [songStepIdx, setSongStepIdx] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [songCompleted, setSongCompleted] = useState<boolean>(false);
  const autoPlayTimersRef = useRef<number[]>([]);

  // Ear training quiz state
  const [earTargetNoteId, setEarTargetNoteId] = useState<string>('C4');
  const [earDifficulty, setEarDifficulty] = useState<'easy' | 'all'>('easy');
  const [earFeedback, setEarFeedback] = useState<{ text: string; isCorrect: boolean } | null>(null);
  const [earStreak, setEarStreak] = useState<number>(0);

  // Recorder state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [recordedNotes, setRecordedNotes] = useState<RecordedEvent[]>([]);
  const recordStartRef = useRef<number>(0);
  const replayTimersRef = useRef<number[]>([]);

  // AudioContext reference (always responsive on gesture)
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setLocalSound(externalSound);
  }, [externalSound]);

  const getAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  // Polyphonic rich instrument synthesizer
  const playTone = useCallback((note: NoteDef) => {
    if (!localSound) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const shiftedMidi = note.midi + octaveShift * 12;
    const freq = midiToFrequency(shiftedMidi);
    const decayTime = sustain ? 1.45 : 0.65;

    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    if (instrument === 'piano') {
      // Rich multi-harmonic acoustic piano approximation
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(freq * 6, 8500), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.8, 600), now + decayTime * 0.8);
      filter.connect(masterGain);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      g1.gain.setValueAtTime(0.45, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.18, now);

      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, now);
      g3.gain.setValueAtTime(0.06, now);

      osc1.connect(g1); g1.connect(filter);
      osc2.connect(g2); g2.connect(filter);
      osc3.connect(g3); g3.connect(filter);

      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.48, now + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, now + decayTime);

      osc1.start(now); osc2.start(now); osc3.start(now);
      osc1.stop(now + decayTime + 0.05);
      osc2.stop(now + decayTime + 0.05);
      osc3.stop(now + decayTime + 0.05);
    } else if (instrument === 'xylophone') {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const hGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 3.98, now);
      hGain.gain.setValueAtTime(0.12, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(masterGain);
      harmonic.connect(hGain);
      hGain.connect(masterGain);

      const xyloDecay = sustain ? 0.75 : 0.45;
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.46, now + 0.006);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, now + xyloDecay);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + xyloDecay + 0.03);
      harmonic.stop(now + 0.16);
    } else if (instrument === 'musicbox') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq * 2, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 4, now);
      g2.gain.setValueAtTime(0.14, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc1.connect(masterGain);
      osc2.connect(g2);
      g2.connect(masterGain);

      const boxDecay = sustain ? 1.3 : 0.7;
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.32, now + 0.005);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, now + boxDecay);

      osc1.start(now); osc2.start(now);
      osc1.stop(now + boxDecay + 0.05);
      osc2.stop(now + 0.45);
    } else {
      // Neşeli Org
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 1.004, now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);

      const orgDecay = sustain ? 0.9 : 0.45;
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.24, now + 0.02);
      masterGain.gain.setValueAtTime(0.2, now + orgDecay * 0.5);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + orgDecay);

      osc1.start(now); osc2.start(now);
      osc1.stop(now + orgDecay + 0.04);
      osc2.stop(now + orgDecay + 0.04);
    }
  }, [localSound, octaveShift, sustain, instrument, getAudioContext]);

  const spawnParticle = useCallback((note: NoteDef) => {
    const id = ++particleIdRef.current;
    const symbols = ['🎵', '🎶', '✨', '⭐'];
    const symbol = symbols[id % symbols.length];
    const leftPercent = note.isBlack
      ? ((note.whiteIndex + 0.72) / WHITE_NOTES.length) * 100
      : ((note.whiteIndex + 0.5) / WHITE_NOTES.length) * 100;

    setParticles(prev => [...prev.slice(-10), { id, noteId: note.id, symbol, color: note.color, leftPercent }]);
    window.setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 850);
  }, []);

  const stopAutoPlay = useCallback(() => {
    autoPlayTimersRef.current.forEach(t => window.clearTimeout(t));
    autoPlayTimersRef.current = [];
    setIsAutoPlaying(false);
  }, []);

  const stopReplay = useCallback(() => {
    replayTimersRef.current.forEach(t => window.clearTimeout(t));
    replayTimersRef.current = [];
    setIsReplaying(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAutoPlay();
      stopReplay();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAutoPlay, stopReplay]);

  const currentSong = SONGS.find(s => s.id === selectedSongId) || SONGS[0];

  const triggerNoteVisual = useCallback((noteId: string, durationMs: number = 220) => {
    setActiveKeys(prev => {
      const next = new Set(prev);
      next.add(noteId);
      return next;
    });
    window.setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(noteId);
        return next;
      });
    }, durationMs);
  }, []);

  // Pick next ear quiz target
  const pickNextEarNote = useCallback((difficulty: 'easy' | 'all') => {
    const pool = difficulty === 'easy' ? WHITE_NOTES.slice(0, 5) : WHITE_NOTES.slice(0, 8);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setEarTargetNoteId(chosen.id);
    setEarFeedback(null);
    window.setTimeout(() => {
      playTone(chosen);
    }, 180);
  }, [playTone]);

  // Main key press handler
  const handleKeyPress = useCallback((note: NoteDef, isAutomated: boolean = false) => {
    playTone(note);
    spawnParticle(note);
    setActiveKeys(prev => {
      const next = new Set(prev);
      next.add(note.id);
      return next;
    });
    setLastPlayedText(`${note.solfege} (${note.name})`);

    if (isAutomated) return;

    // Record if recording
    if (isRecording) {
      const offsetMs = Date.now() - recordStartRef.current;
      setRecordedNotes(prev => [...prev, { noteId: note.id, offsetMs }]);
    }

    // Handle Song Learning Step
    if (mode === 'learn' && !isAutoPlaying && !songCompleted) {
      const targetStep = currentSong.steps[songStepIdx];
      if (targetStep && targetStep.noteId === note.id) {
        const nextIdx = songStepIdx + 1;
        if (nextIdx >= currentSong.steps.length) {
          setSongCompleted(true);
          setSongStepIdx(nextIdx);
          onScore?.(20);
          if (localSound) soundFx.playFanfare();
        } else {
          setSongStepIdx(nextIdx);
          onScore?.(2);
        }
      }
    }

    // Handle Ear Training Quiz
    if (mode === 'ear') {
      if (note.id === earTargetNoteId) {
        setEarStreak(s => s + 1);
        setEarFeedback({ text: `Harika ${daughterName}! Doğru nota: ${note.solfege}! 🎉`, isCorrect: true });
        onScore?.(10);
        if (localSound) soundFx.playSuccess();
        window.setTimeout(() => {
          pickNextEarNote(earDifficulty);
        }, 1250);
      } else {
        setEarStreak(0);
        setEarFeedback({ text: `Bu ${note.solfege} notasıydı. Tekrar dinleyip bulalım! 🎵`, isCorrect: false });
      }
    }
  }, [
    playTone, spawnParticle, isRecording, mode, isAutoPlaying, songCompleted,
    currentSong, songStepIdx, onScore, localSound, earTargetNoteId, daughterName,
    pickNextEarNote, earDifficulty
  ]);

  const handleKeyRelease = useCallback((noteId: string) => {
    setActiveKeys(prev => {
      if (!prev.has(noteId)) return prev;
      const next = new Set(prev);
      next.delete(noteId);
      return next;
    });
  }, []);

  // Physical Keyboard Bindings (A S D F G H J K L ; and W E T Y U O P)
  const pressedPhysicalKeys = useRef<Set<string>>(new Set());
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const pressed = e.key.toUpperCase();
      if (pressedPhysicalKeys.current.has(pressed)) return;

      const matched = BASE_NOTES.find(n => n.keyHint === pressed);
      if (matched) {
        e.preventDefault();
        pressedPhysicalKeys.current.add(pressed);
        handleKeyPress(matched);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const released = e.key.toUpperCase();
      pressedPhysicalKeys.current.delete(released);
      const matched = BASE_NOTES.find(n => n.keyHint === released);
      if (matched) {
        handleKeyRelease(matched.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyPress, handleKeyRelease]);

  // Auto-play selected song
  const handleAutoPlaySong = () => {
    if (isAutoPlaying) {
      stopAutoPlay();
      return;
    }
    stopReplay();
    setSongCompleted(false);
    setSongStepIdx(0);
    setIsAutoPlaying(true);

    let elapsed = 120;
    currentSong.steps.forEach((step, idx) => {
      const note = BASE_NOTES.find(n => n.id === step.noteId);
      if (!note) return;

      const timer = window.setTimeout(() => {
        setSongStepIdx(idx);
        playTone(note);
        spawnParticle(note);
        triggerNoteVisual(note.id, Math.max(180, step.durationMs - 60));
        setLastPlayedText(`${note.solfege} (${note.name})`);
      }, elapsed);

      autoPlayTimersRef.current.push(timer);
      elapsed += step.durationMs;
    });

    const endTimer = window.setTimeout(() => {
      setIsAutoPlaying(false);
      setSongStepIdx(0);
    }, elapsed + 100);
    autoPlayTimersRef.current.push(endTimer);
  };

  // Toggle Recording
  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      stopAutoPlay();
      stopReplay();
      setRecordedNotes([]);
      recordStartRef.current = Date.now();
      setIsRecording(true);
    }
  };

  // Replay recorded melody
  const handleReplayRecording = () => {
    if (isReplaying) {
      stopReplay();
      return;
    }
    if (recordedNotes.length === 0) return;

    stopAutoPlay();
    setIsReplaying(true);

    let maxOffset = 0;
    recordedNotes.forEach((ev) => {
      const note = BASE_NOTES.find(n => n.id === ev.noteId);
      if (!note) return;
      if (ev.offsetMs > maxOffset) maxOffset = ev.offsetMs;

      const t = window.setTimeout(() => {
        playTone(note);
        spawnParticle(note);
        triggerNoteVisual(note.id, 240);
        setLastPlayedText(`${note.solfege} (${note.name})`);
      }, ev.offsetMs);
      replayTimersRef.current.push(t);
    });

    const endT = window.setTimeout(() => {
      setIsReplaying(false);
    }, maxOffset + 450);
    replayTimersRef.current.push(endT);
  };

  // Determine highlighted target key for learn mode or ear easy mode
  const learnTargetNoteId = mode === 'learn' && !songCompleted ? currentSong.steps[songStepIdx]?.noteId : null;

  return (
    <div className="w-full flex flex-col gap-3 select-none">
      {/* Studio Control Console */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-3 sm:p-4 space-y-3">
        
        {/* Top Control Row: Mode Switcher + Sound/Octave */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          
          {/* Play Mode Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl">
            <button
              onClick={() => {
                stopAutoPlay();
                setMode('free');
                setEarFeedback(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 min-h-[40px] ${
                mode === 'free'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Music className="w-3.5 h-3.5 text-rose-500" />
              <span>Serbest Çal</span>
            </button>

            <button
              onClick={() => {
                stopAutoPlay();
                setMode('learn');
                setSongStepIdx(0);
                setSongCompleted(false);
                setEarFeedback(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 min-h-[40px] ${
                mode === 'learn'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Şarkı Öğren</span>
            </button>

            <button
              onClick={() => {
                stopAutoPlay();
                setMode('ear');
                pickNextEarNote(earDifficulty);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 min-h-[40px] ${
                mode === 'ear'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 text-sky-600" />
              <span>Kulaktan Bul</span>
            </button>
          </div>

          {/* Right Controls: Instruments + Octave + Sustain */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Instruments */}
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
              {INSTRUMENTS.map(inst => (
                <button
                  key={inst.id}
                  onClick={() => setInstrument(inst.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 min-h-[36px] ${
                    instrument === inst.id
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title={inst.label}
                >
                  <span>{inst.emoji}</span>
                  <span className="hidden md:inline">{inst.label}</span>
                </button>
              ))}
            </div>

            {/* Octave Shift */}
            <div className="flex items-center gap-1 bg-stone-100 px-1.5 py-1 rounded-xl">
              <button
                onClick={() => setOctaveShift(o => Math.max(-1, o - 1))}
                disabled={octaveShift <= -1}
                className="w-7 h-7 rounded-lg bg-white text-stone-700 hover:bg-stone-200 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                title="Kalın Oktav"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono tabular-nums font-bold text-stone-700 px-1 whitespace-nowrap">
                {octaveShift === 0 ? 'Orta' : octaveShift < 0 ? 'Kalın' : 'İnce'}
              </span>
              <button
                onClick={() => setOctaveShift(o => Math.min(1, o + 1))}
                disabled={octaveShift >= 1}
                className="w-7 h-7 rounded-lg bg-white text-stone-700 hover:bg-stone-200 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                title="İnce Oktav"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Sound toggle */}
            <button
              onClick={() => setLocalSound(s => !s)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[38px] whitespace-nowrap shrink-0 ${
                localSound
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-stone-100 border-stone-200 text-stone-600'
              }`}
            >
              {localSound ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-stone-400" />}
              <span className="hidden sm:inline">{localSound ? 'Ses Açık' : 'Sessiz'}</span>
            </button>
          </div>
        </div>

        {/* Sub-Bar Contextual Controls per Mode */}
        {mode === 'free' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
            {/* Live Note Readout */}
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <span className="font-semibold text-stone-900">Çalınan Nota:</span>
              <span className="font-mono font-bold text-rose-700">{lastPlayedText}</span>
            </div>

            {/* Recorder & Visual Options */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleRecording}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 min-h-[38px] ${
                  isRecording
                    ? 'bg-rose-600 text-white shadow-xs animate-pulse'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-800'
                }`}
              >
                {isRecording ? <Square className="w-3.5 h-3.5 fill-white" /> : <Circle className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />}
                <span>{isRecording ? 'Kaydı Durdur' : 'Melodi Kaydet'}</span>
              </button>

              {recordedNotes.length > 0 && !isRecording && (
                <button
                  onClick={handleReplayRecording}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 min-h-[38px] ${
                    isReplaying
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  }`}
                >
                  {isReplaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  <span>{isReplaying ? 'Durdur' : `Kaydı Dinle (${recordedNotes.length})`}</span>
                </button>
              )}

              <button
                onClick={() => setSustain(s => !s)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                  sustain ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-stone-200 text-stone-500'
                }`}
              >
                Yankı: {sustain ? 'Açık' : 'Kapalı'}
              </button>

              <button
                onClick={() => setRainbowKeys(r => !r)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                  rainbowKeys ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-white border-stone-200 text-stone-600'
                }`}
              >
                {rainbowKeys ? '🌈 Gökkuşağı' : '🎹 Klasik'}
              </button>

              <button
                onClick={() => setLabelMode(m => m === 'solfege' ? 'letters' : m === 'letters' ? 'keys' : 'solfege')}
                className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[38px]"
                title="Tuş Etiketlerini Değiştir"
              >
                <Eye className="w-3.5 h-3.5 text-stone-500" />
                <span>{labelMode === 'solfege' ? 'Do-Re-Mi' : labelMode === 'letters' ? 'C-D-E' : 'Klavye (A-L)'}</span>
              </button>
            </div>
          </div>
        )}

        {mode === 'learn' && (
          <div className="pt-2 border-t border-stone-100 space-y-2.5">
            {/* Song Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
              {SONGS.map(song => {
                const isSel = song.id === selectedSongId;
                return (
                  <button
                    key={song.id}
                    onClick={() => {
                      stopAutoPlay();
                      setSelectedSongId(song.id);
                      setSongStepIdx(0);
                      setSongCompleted(false);
                    }}
                    className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                      isSel
                        ? 'bg-stone-900 border-stone-900 text-white shadow-xs'
                        : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-800'
                    }`}
                  >
                    <span className="text-lg shrink-0">{song.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{song.title}</div>
                      <div className={`text-[10px] truncate ${isSel ? 'text-stone-300' : 'text-stone-500'}`}>
                        {song.steps.length} nota
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Song Guidance & Progress Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl">{currentSong.emoji}</span>
                <div>
                  {songCompleted ? (
                    <div className="text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Harika {daughterName}! "{currentSong.title}" şarkısını tamamladın! 🎉</span>
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm font-bold text-stone-900">
                      {isAutoPlaying
                        ? `"${currentSong.title}" çalınıyor, izle ve dinle...`
                        : `Parlayan tuşa bas: ${BASE_NOTES.find(n => n.id === learnTargetNoteId)?.solfege || ''}`
                      }
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5 tabular-nums">
                    <span>İlerleme: {Math.min(songStepIdx, currentSong.steps.length)} / {currentSong.steps.length} nota</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleAutoPlaySong}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 min-h-[38px] ${
                    isAutoPlaying
                      ? 'bg-rose-600 text-white'
                      : 'bg-stone-900 hover:bg-stone-800 text-white'
                  }`}
                >
                  {isAutoPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  <span>{isAutoPlaying ? 'Durdur' : 'Önce Dinle'}</span>
                </button>

                <button
                  onClick={() => {
                    stopAutoPlay();
                    setSongStepIdx(0);
                    setSongCompleted(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Başa Al</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'ear' && (
          <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 bg-sky-50/70 border border-sky-200/80 rounded-xl px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-stone-900">
                  {earFeedback ? earFeedback.text : 'Sesi dinle ve doğru piyano tuşunu bul!'}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5 tabular-nums">
                  <span className="flex items-center gap-1 font-semibold text-amber-700">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> Seri: {earStreak}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{earDifficulty === 'easy' ? 'İlk 5 Tuş (Kolay)' : 'Tüm Oktav (8 Tuş)'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const target = BASE_NOTES.find(n => n.id === earTargetNoteId);
                  if (target) playTone(target);
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Sesi Tekrar Çal</span>
              </button>

              <button
                onClick={() => {
                  const nextDiff = earDifficulty === 'easy' ? 'all' : 'easy';
                  setEarDifficulty(nextDiff);
                  pickNextEarNote(nextDiff);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {earDifficulty === 'easy' ? '8 Tuşa Geç' : '5 Tuş (Kolay)'}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* REAL TACTILE PIANO KEYBOARD CABINET */}
      <div className="relative bg-stone-900 rounded-2xl sm:rounded-3xl p-2 sm:p-4 shadow-xl border border-stone-800 overflow-hidden">
        
        {/* Top Wooden / Felt Strip */}
        <div className="flex items-center justify-between px-2 pb-2 sm:pb-3 text-stone-300">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Award className="w-4 h-4 text-amber-400" />
            <span>{daughterName} · Sihirli Piyano Atölyesi</span>
          </div>
          <div className="text-[11px] font-mono text-stone-400 hidden sm:block">
            Çoklu Dokunma & Klavye (A–L) Destekli
          </div>
        </div>

        {/* Red Velvet Felt Trim */}
        <div className="h-2 w-full bg-gradient-to-b from-rose-900 to-rose-700 rounded-t-lg shadow-inner" />

        {/* Keybed Area with Floating Particles */}
        <div
          className="relative w-full h-52 sm:h-64 md:h-72 select-none touch-none"
          style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
        >
          {/* Floating Music Particles */}
          <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
            {particles.map(p => (
              <div
                key={p.id}
                className="absolute bottom-8 text-2xl sm:text-3xl font-bold animate-piano-float"
                style={{ left: `${p.leftPercent}%`, color: p.color }}
              >
                {p.symbol}
              </div>
            ))}
          </div>

          {/* WHITE KEYS LAYER */}
          <div className="grid grid-cols-10 gap-0.5 sm:gap-1 w-full h-full bg-stone-950 p-0.5 sm:p-1 rounded-b-xl">
            {WHITE_NOTES.map((note, idx) => {
              const isPressed = activeKeys.has(note.id);
              const isLearnTarget = learnTargetNoteId === note.id;
              const isEarDimmed = mode === 'ear' && (
                (earDifficulty === 'easy' && idx >= 5) ||
                (earDifficulty === 'all' && idx >= 8)
              );

              const labelText = labelMode === 'solfege'
                ? note.solfege
                : labelMode === 'letters'
                ? note.name
                : note.keyHint;

              return (
                <button
                  key={note.id}
                  type="button"
                  disabled={isEarDimmed}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    handleKeyPress(note);
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    handleKeyRelease(note.id);
                  }}
                  onPointerCancel={() => handleKeyRelease(note.id)}
                  onPointerLeave={() => handleKeyRelease(note.id)}
                  style={{
                    touchAction: 'none',
                    borderBottomColor: rainbowKeys ? note.color : '#D6D3D1',
                  }}
                  className={`relative h-full rounded-b-xl sm:rounded-b-2xl flex flex-col items-center justify-end pb-2 sm:pb-3 transition-transform duration-75 cursor-pointer border-b-[6px] sm:border-b-[8px] focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isEarDimmed
                      ? 'bg-stone-300 opacity-35 cursor-not-allowed'
                      : isPressed
                      ? 'bg-amber-50 translate-y-[3px] shadow-inner'
                      : isLearnTarget
                      ? 'bg-amber-100 ring-2 sm:ring-4 ring-amber-400 shadow-lg'
                      : 'bg-gradient-to-b from-white via-stone-50 to-stone-100 hover:from-stone-50 shadow-md'
                  }`}
                >
                  {/* Learn Mode Guidance Indicator */}
                  {isLearnTarget && (
                    <div className="mb-auto mt-10 sm:mt-16 flex flex-col items-center pointer-events-none">
                      <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-amber-500 text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-md animate-bounce">
                        👇
                      </span>
                    </div>
                  )}

                  {/* Color dot for kids */}
                  {rainbowKeys && !isEarDimmed && (
                    <span
                      className="w-3 h-3 sm:w-4 sm:h-4 rounded-full mb-1.5 shadow-2xs"
                      style={{ backgroundColor: note.color }}
                    />
                  )}

                  {/* Note Label */}
                  <span className={`font-display font-extrabold text-[11px] sm:text-sm md:text-base leading-none ${
                    isPressed ? 'text-rose-700' : 'text-stone-800'
                  }`}>
                    {labelText}
                  </span>

                  {/* Tiny key hint below solfege */}
                  {labelMode === 'solfege' && (
                    <span className="hidden sm:block text-[9px] font-mono text-stone-400 mt-1">
                      {note.keyHint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* BLACK KEYS LAYER (Sharps/Flats) */}
          <div className="absolute inset-x-0.5 sm:inset-x-1 top-0.5 sm:top-1 h-[58%] pointer-events-none z-20">
            {BLACK_NOTES.map((note) => {
              const isPressed = activeKeys.has(note.id);
              const isLearnTarget = learnTargetNoteId === note.id;
              // Exact percentage center between whiteIndex and whiteIndex + 1 across 10 white keys
              const leftPct = ((note.whiteIndex + 1) / WHITE_NOTES.length) * 100;

              return (
                <button
                  key={note.id}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    handleKeyPress(note);
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    handleKeyRelease(note.id);
                  }}
                  onPointerCancel={() => handleKeyRelease(note.id)}
                  onPointerLeave={() => handleKeyRelease(note.id)}
                  style={{
                    left: `${leftPct}%`,
                    width: '6.2%',
                    transform: isPressed ? 'translate(-50%, 2px)' : 'translate(-50%, 0)',
                    touchAction: 'none',
                  }}
                  className={`pointer-events-auto absolute top-0 h-full rounded-b-lg sm:rounded-b-xl flex flex-col items-center justify-end pb-2 transition-transform duration-75 cursor-pointer border-x border-b-4 ${
                    isPressed
                      ? 'bg-stone-700 border-stone-800 shadow-inner'
                      : isLearnTarget
                      ? 'bg-amber-600 border-amber-800 ring-2 ring-amber-300 shadow-lg'
                      : 'bg-gradient-to-b from-stone-900 via-stone-800 to-stone-950 border-black shadow-lg hover:from-stone-800'
                  }`}
                  title={`${note.turkishName} (${note.keyHint})`}
                >
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold text-stone-300">
                    {labelMode === 'keys' ? note.keyHint : note.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

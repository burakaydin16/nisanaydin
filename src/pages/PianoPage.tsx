import React, { useEffect, useState } from 'react';
import { ArrowLeft, Music, Palette, Gamepad2, Trophy } from 'lucide-react';
import { SiteConfig } from '../types/site';
import { AppRoute } from '../types/routes';
import { PianoGame } from '../components/PianoGame';
import { soundFx } from '../utils/audioEffects';

interface PianoPageProps {
  config: SiteConfig;
  onNavigate: (route: AppRoute) => void;
  onOpenAdmin: () => void;
}

export const PianoPage: React.FC<PianoPageProps> = ({
  config,
  onNavigate,
}) => {
  const [stars, setStars] = useState<number>(0);

  useEffect(() => {
    soundFx.soundEnabled = true;
    soundFx.voiceEnabled = true;

    return () => {
      soundFx.muteAll();
      soundFx.soundEnabled = false;
      soundFx.voiceEnabled = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-800 flex flex-col select-none">
      {/* Compact Studio Header */}
      <header className="h-14 sm:h-16 px-3 sm:px-6 bg-white/95 backdrop-blur-md border-b border-stone-200 flex items-center justify-between shrink-0 z-20 shadow-xs">
        <button
          onClick={() => onNavigate('/')}
          className="group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          title="Ana Sayfaya Dön"
        >
          <ArrowLeft className="w-4 h-4 text-white group-hover:-translate-x-0.5 transition-transform" />
          <span>Geri</span>
          <span className="hidden sm:inline text-xs font-normal text-stone-300">| Ana Sayfa</span>
        </button>

        <h1 className="font-display font-bold text-sm sm:text-lg text-stone-900 flex items-center gap-2 truncate">
          <Music className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 shrink-0" />
          <span className="truncate">{config.daughterName} · Sihirli Piyano</span>
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs font-bold tabular-nums">
            <Trophy className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>{stars} Yıldız</span>
          </div>

          <button
            onClick={() => onNavigate('/oyun')}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
            title="Oyun Odası"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Oyun Odası</span>
          </button>

          <button
            onClick={() => onNavigate('/boyama')}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
            title="Sihirli Boyama"
          >
            <Palette className="w-3.5 h-3.5 text-rose-100" />
            <span className="hidden sm:inline">Boyama</span>
          </button>
        </div>
      </header>

      {/* Main Piano Viewport */}
      <main className="flex-1 flex flex-col justify-center p-3 sm:p-6 max-w-6xl w-full mx-auto">
        <PianoGame
          daughterName={config.daughterName}
          soundEnabled={true}
          onScore={(pts) => setStars(s => s + pts)}
        />
      </main>
    </div>
  );
};

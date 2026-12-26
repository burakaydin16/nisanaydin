import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Compass, Maximize2, Minimize2, RotateCcw, Ruler, SlidersHorizontal } from 'lucide-react';
import { SiteConfig } from '../types/site';
import { AppRoute } from '../types/routes';

const TOUR_BASE_URL = '/virtual-tour/tour.html';
const TOUR_VERSION = 'v=5';

interface VirtualTourPageProps {
  config: SiteConfig;
  onNavigate: (route: AppRoute) => void;
  onOpenAdmin: () => void;
}

export const VirtualTourPage: React.FC<VirtualTourPageProps> = ({
  onNavigate,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [iframeSrc, setIframeSrc] = useState(`${TOUR_BASE_URL}?${TOUR_VERSION}`);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'tour:measureState') {
        setIsMeasuring(Boolean(event.data.active));
      } else if (event.data?.type === 'tour:studioState') {
        setIsStudioOpen(Boolean(event.data.active));
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('message', handleMessage);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && wrapperRef.current) {
        await wrapperRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browsers/iframes that block Fullscreen API
    }
  };

  const handleToggleStudio = () => {
    const next = !isStudioOpen;
    setIsStudioOpen(next);
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'tour:toggleStudio', on: next },
      '*'
    );
  };

  const handleToggleMeasure = () => {
    const next = !isMeasuring;
    setIsMeasuring(next);
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'tour:toggleMeasure', on: next },
      '*'
    );
  };

  const handleReload = () => {
    setIsMeasuring(false);
    setIsStudioOpen(false);
    setIframeSrc(`${TOUR_BASE_URL}?${TOUR_VERSION}&t=${Date.now()}`);
  };

  return (
    <div
      ref={wrapperRef}
      className="h-[100dvh] w-full overflow-hidden bg-[#cfd6da] text-stone-900 flex flex-col"
    >
      <header className="h-12 sm:h-14 px-3 sm:px-5 bg-white border-b border-stone-200 flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20">
        <button
          onClick={() => onNavigate('/')}
          className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Ana Sayfaya Dön"
        >
          <ArrowLeft className="w-4 h-4 text-white group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden xs:inline sm:inline">Ana Sayfa</span>
        </button>

        <h1 className="font-display font-bold text-sm sm:text-base text-stone-900 flex items-center gap-2 truncate min-w-0">
          <Compass className="w-4 h-4 text-stone-700 shrink-0" />
          <span className="truncate">Sanal Tur · 3D Daire Görünümü</span>
        </h1>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={handleToggleStudio}
            aria-pressed={isStudioOpen}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              isStudioOpen
                ? 'bg-[#2a6f74] border-[#1f565a] text-white'
                : 'bg-[#eef6f6] hover:bg-[#dcecec] border-[#b7d6d8] text-[#1f565a]'
            }`}
            title="Tasarım Stüdyosu (Boya, Mobilya, Atmosfer, Ölçü, Paylaş)"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>Stüdyo</span>
          </button>

          <button
            onClick={handleToggleMeasure}
            aria-pressed={isMeasuring}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              isMeasuring
                ? 'bg-[#ffd400] border-stone-900 text-stone-900'
                : 'bg-[#fff8d6] hover:bg-[#ffef9f] border-amber-300 text-stone-900'
            }`}
            title="İki nokta seçerek mesafe ölç (Cetvel)"
          >
            <Ruler className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Cetvel</span>
          </button>

          <button
            onClick={handleReload}
            className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Sanal turu yeniden başlat"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Yenile</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? 'Çık' : 'Tam Ekran'}
            </span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 w-full relative">
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          title="3D Daire Sanal Turu"
          className="w-full h-full border-0 block bg-[#cfd6da]"
          allow="fullscreen; autoplay"
          loading="eager"
        />
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false, className = '' }) => {
  const { isInstalled, isIOS, canPrompt, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canPrompt) {
      await promptInstall();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          className ||
          (compact
            ? 'flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 transition hover:bg-amber-400/25'
            : 'flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2 text-xs font-extrabold text-amber-200 backdrop-blur transition hover:bg-amber-400/25')
        }
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>Ilovani o‘rnatish</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-amber-400/35 bg-slate-950 p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-white">
                <Share className="h-4 w-4 text-amber-300" />
                <span>Ilovani o‘rnatish</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg bg-white/10 p-1 text-slate-300 hover:bg-white/20"
                aria-label="Yopish"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <p className="text-xs leading-relaxed text-slate-300">
                Safari’da pastdagi <strong>Ulashish (Share)</strong> tugmasini bosing va{' '}
                <strong>“Bosh ekranga qo‘shish”</strong> (Add to Home Screen) bandini tanlang.
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-slate-300">
                Brauzer menyusini (<strong>⋮</strong>) ochib, <strong>“Ilovani o‘rnatish”</strong> yoki{' '}
                <strong>“Bosh ekranga qo‘shish”</strong> bandini tanlang — o‘yin telefon va kompyuterda alohida ilova
                sifatida ochiladi.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

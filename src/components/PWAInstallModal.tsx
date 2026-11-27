import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone, Apple, Check, Share, MoreVertical } from 'lucide-react';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'android' | 'ios'>('android');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      onClose();
    }
    setDeferredPrompt(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-full bg-emerald-500/20 text-emerald-400">
              <Download className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-slate-100">Pasang Aplikasi AkhaFin</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* App Preview Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
            <img
              src="/icons/icon-192.svg"
              alt="AkhaFin Icon"
              className="w-12 h-12 rounded-2xl shadow-lg shadow-emerald-500/20 border border-emerald-500/40"
            />
            <div>
              <h3 className="text-sm font-bold text-white">AkhaFin – Smart Financial</h3>
              <p className="text-xs text-slate-400">Smart Financial, Better Future.</p>
              <span className="text-[10px] text-emerald-400 font-semibold">PWA • Gratis • Aman</span>
            </div>
          </div>

          {/* 1-Click Native Install Button (if browser supports beforeinstallprompt) */}
          {deferredPrompt && !isInstalled && (
            <button
              type="button"
              onClick={handleNativeInstall}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              Pasang Sekarang (Instal Otomatis)
            </button>
          )}

          {isInstalled && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Aplikasi AkhaFin sudah terpasang di perangkat ini!</span>
            </div>
          )}

          {/* OS Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'android'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Android (Chrome)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ios')}
              className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'ios'
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Apple className="w-4 h-4" />
              iPhone / iPad (Safari)
            </button>
          </div>

          {/* Step by step guide */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            {activeTab === 'android' ? (
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Buka peramban <strong>Google Chrome</strong> di smartphone Android Anda.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <p className="text-slate-300 leading-relaxed flex items-center gap-1.5 flex-wrap">
                    Ketuk tombol menu titik tiga <MoreVertical className="w-3.5 h-3.5 text-slate-400 inline" /> di sudut kanan atas browser.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Pilih menu <strong>"Pasang aplikasi"</strong> atau <strong>"Tambahkan ke Layar Utama"</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    4
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    AkhaFin kini hadir di beranda HP Anda dengan ikon premium dan pengalaman fullscreen tanpa browser bar!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-200 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Buka situs ini menggunakan peramban <strong>Safari</strong> di iPhone Anda.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-200 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <p className="text-slate-300 leading-relaxed flex items-center gap-1.5 flex-wrap">
                    Ketuk tombol <strong>Bagikan (Share)</strong> <Share className="w-3.5 h-3.5 text-blue-400 inline" /> di bilah navigasi bawah Safari.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-200 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Gulir ke bawah dan ketuk <strong>"Tambahkan ke Layar Utama" (Add to Home Screen)</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-200 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    4
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Ketuk <strong>"Tambah"</strong> di kanan atas. Selesai! AkhaFin siap dibuka seperti aplikasi App Store asli.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

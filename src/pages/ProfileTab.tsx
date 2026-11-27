import React, { useState } from 'react';
import {
  User,
  Shield,
  Moon,
  Sun,
  Download,
  Upload,
  RotateCcw,
  Database,
  Lock,
  Check,
  AlertCircle,
  Copy,
  ExternalLink,
  Smartphone
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import { saveSupabaseConfig, getStoredSupabaseConfig } from '../services/supabase';

interface ProfileTabProps {
  onOpenPWAInstall: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ onOpenPWAInstall }) => {
  const {
    user,
    updateUserProfile,
    exportAllDataJSON,
    importAllDataJSON,
    resetToDemoData
  } = useFinancial();

  // Profile Edit State
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(user.avatar);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // PIN Settings State
  const [pinEnabled, setPinEnabled] = useState(user.pinEnabled);
  const [pinCode, setPinCode] = useState(user.pinCode || '');
  const [pinMessage, setPinMessage] = useState<string | null>(null);

  // Supabase Config State
  const [showDbModal, setShowDbModal] = useState(false);
  const [supabaseUrl, setSupabaseUrl] = useState(() => getStoredSupabaseConfig().url);
  const [supabaseKey, setSupabaseKey] = useState(() => getStoredSupabaseConfig().anonKey);
  const [dbStatus, setDbStatus] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  // Backup / Restore message
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  // Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, email, avatar });
    setIsEditingProfile(false);
  };

  // Toggle Theme
  const handleToggleTheme = () => {
    const newTheme = user.theme === 'dark' ? 'light' : 'dark';
    updateUserProfile({ theme: newTheme });
  };

  // Save PIN
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinEnabled && pinCode.length !== 6) {
      setPinMessage('PIN harus terdiri dari tepat 6 digit angka.');
      return;
    }
    updateUserProfile({ pinEnabled, pinCode });
    setPinMessage('Pengaturan PIN keamanan berhasil diperbarui!');
    setTimeout(() => setPinMessage(null), 3000);
  };

  // Export JSON Backup
  const handleExportBackup = () => {
    const jsonStr = exportAllDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AkhaFin_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Cadangan data berhasil diunduh dalam format JSON!');
    setTimeout(() => setBackupMessage(null), 3000);
  };

  // Import JSON Restore
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const res = importAllDataJSON(content);
        if (res.success) {
          setBackupMessage('Data AkhaFin berhasil dipulihkan!');
        } else {
          setBackupMessage(res.message);
        }
        setTimeout(() => setBackupMessage(null), 4000);
      };
      reader.readAsText(file);
    }
  };

  // Save Supabase
  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig(supabaseUrl, supabaseKey);
    setDbStatus('Konfigurasi Supabase berhasil disimpan!');
    setTimeout(() => {
      setDbStatus(null);
      setShowDbModal(false);
    }, 1500);
  };

  const copySqlSchema = () => {
    const sqlScript = `-- Salin skrip lengkap dari schema.sql untuk inisialisasi tabel di Supabase SQL Editor
-- Silakan periksa file src/database/schema.sql yang telah disediakan lengkap dengan RLS dan trigger saldo otomatis!`;
    navigator.clipboard.writeText(sqlScript);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* 1. User Header & Avatar Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-[#0A1128] border border-slate-800 shadow-xl space-y-4 text-center relative overflow-hidden">
        <div className="relative inline-block mx-auto">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-20 h-20 rounded-full object-cover border-4 border-emerald-500 shadow-xl shadow-emerald-500/20 mx-auto"
          />
          <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0A1128] flex items-center justify-center text-white text-[10px] font-bold">
            ✓
          </span>
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">{user.name}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            AkhaFin Premium Member
          </span>
        </div>

        {!isEditingProfile ? (
          <button
            type="button"
            onClick={() => setIsEditingProfile(true)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            Ubah Informasi Profil
          </button>
        ) : (
          <form onSubmit={handleSaveProfile} className="pt-3 text-left space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-2.5 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-2.5 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">URL Foto Profil</label>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-2.5 text-xs text-white"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 2. Preferences & Theme */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-xl">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Preferensi Aplikasi
        </h3>

        {/* Theme Switcher */}
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-slate-800 text-slate-300">
              {user.theme === 'dark' ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </span>
            <div>
              <p className="text-xs font-bold text-white">Tema Tampilan</p>
              <p className="text-[11px] text-slate-400">
                {user.theme === 'dark' ? 'Fintech Dark Navy (Aktif)' : 'Clean Slate Light (Aktif)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700"
          >
            Ganti ke {user.theme === 'dark' ? 'Terang' : 'Gelap'}
          </button>
        </div>

        {/* Currency setting */}
        <div className="flex items-center justify-between py-1 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs">
              IDR
            </span>
            <div>
              <p className="text-xs font-bold text-white">Mata Uang & Format</p>
              <p className="text-[11px] text-slate-400">Rupiah Indonesia (Rp 1.000.000)</p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-400">Aktif</span>
        </div>

        {/* PWA Install guide modal trigger */}
        <div className="flex items-center justify-between py-1 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Smartphone className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">Instalasi PWA</p>
              <p className="text-[11px] text-slate-400">Pasang di homescreen Android / iPhone</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPWAInstall}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
          >
            Panduan
          </button>
        </div>
      </div>

      {/* 3. PIN Security Settings */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Keamanan & PIN Akses
          </h3>
        </div>

        <form onSubmit={handleSavePin} className="space-y-3">
          <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800 cursor-pointer">
            <span className="text-xs font-bold text-slate-200">Kunci Aplikasi dengan PIN 6 Digit</span>
            <input
              type="checkbox"
              checked={pinEnabled}
              onChange={(e) => setPinEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-800 border-slate-700"
            />
          </label>

          {pinEnabled && (
            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400">Atur 6 Digit PIN Numerik</label>
              <input
                type="password"
                maxLength={6}
                inputMode="numeric"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="123456"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-2.5 text-center text-lg font-mono tracking-widest text-white outline-none focus:border-emerald-500"
              />
            </div>
          )}

          {pinMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
              {pinMessage}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold border border-slate-700"
          >
            Simpan Pengaturan PIN
          </button>
        </form>
      </div>

      {/* 4. Database & Supabase Cloud Integration */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Database & Supabase
            </h3>
          </div>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            PostgreSQL Ready
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          AkhaFin dilengkapi dengan skema database PostgreSQL relasional dengan Row Level Security (RLS) dan trigger saldo konsisten untuk integrasi Supabase.
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDbModal(true)}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            Konfigurasi Supabase
          </button>

          <button
            type="button"
            onClick={copySqlSchema}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5"
            title="Salin Info Schema SQL"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            {copiedSql ? 'Disalin!' : 'SQL'}
          </button>
        </div>
      </div>

      {/* 5. Data Backup & Restore */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-xl">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Cadangan & Pemulihan Data
        </h3>

        {backupMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{backupMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Unduh Cadangan (JSON)
          </button>

          <label className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold border border-slate-700 cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-blue-400" />
            <span>Pulihkan Data (JSON)</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>

        {/* Reset to demo data */}
        <div className="pt-2 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset data keuangan ke data demo awal?')) {
                resetToDemoData();
              }
            }}
            className="w-full py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/30 flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset ke Data Demo Awal
          </button>
        </div>
      </div>

      {/* Supabase Config Modal */}
      {showDbModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#0B132B] border border-slate-800 p-5 space-y-4 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                Konfigurasi Supabase Cloud
              </h3>
              <button
                type="button"
                onClick={() => setShowDbModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSupabase} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-300">Project URL Supabase</label>
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-slate-300">Anon Public Key</label>
                <input
                  type="password"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5..."
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {dbStatus && (
                <p className="text-xs text-emerald-400 font-semibold">{dbStatus}</p>
              )}

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Skema SQL lengkap dengan tabel <code>users</code>, <code>financial_accounts</code>, <code>transactions</code>, <code>budgets</code>, <code>savings_goals</code>, RLS, dan triggers tersedia di file <code>schema.sql</code>.
              </p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Simpan Konfigurasi
                </button>
                <button
                  type="button"
                  onClick={() => setShowDbModal(false)}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Tutup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

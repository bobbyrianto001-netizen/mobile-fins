import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabaseClient(url?: string, anonKey?: string): SupabaseClient | null {
  const finalUrl = url || localStorage.getItem('akhafin_sb_url') || '';
  const finalKey = anonKey || localStorage.getItem('akhafin_sb_key') || '';

  if (!finalUrl || !finalKey) {
    return null;
  }

  if (cachedClient && lastUrl === finalUrl && lastKey === finalKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(finalUrl, finalKey);
    lastUrl = finalUrl;
    lastKey = finalKey;
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  if (url && anonKey) {
    localStorage.setItem('akhafin_sb_url', url);
    localStorage.setItem('akhafin_sb_key', anonKey);
    cachedClient = null;
  } else {
    localStorage.removeItem('akhafin_sb_url');
    localStorage.removeItem('akhafin_sb_key');
    cachedClient = null;
  }
}

export function getStoredSupabaseConfig(): { url: string; anonKey: string } {
  return {
    url: localStorage.getItem('akhafin_sb_url') || '',
    anonKey: localStorage.getItem('akhafin_sb_key') || ''
  };
}

# AkhaFin – Smart Financial Management (PWA)

> **"Smart Financial, Better Future."**  
> Aplikasi pencatatan dan pengelolaan keuangan pribadi dan keluarga yang modern, profesional, responsif, dan mobile-first.

---

## 🌟 Fitur Utama

- 📱 **Mobile-First PWA**: Tampilan fintech premium dengan navigasi jempol yang ergonomis, offline caching, dan manifest standalone.
- 💳 **Manajemen Akun & E-Wallet**: Mendukung Bank BCA, Mandiri, BRI, BNI, CIMB Niaga, Bank Jago, SeaBank, DANA, GoPay, OVO, ShopeePay, LinkAja, dan Uang Tunai.
- 💰 **Pencatatan Pemasukan & Pengeluaran**: Dilengkapi input nominal otomatis IDR, quick tags (`+50rb`, `+100rb`, `+500rb`, `+1jt`), serta upload bukti/foto struk.
- 🔄 **Transfer Antar Rekening**: Terhubung secara konsisten antar akun dengan opsi biaya admin (misal BI-FAST) tanpa double-counting di laporan arus kas.
- 📊 **Statistik & Analisis Interaktif**: Grafik arus kas bulanan, grafik donat porsi kategori pengeluaran, perbandingan MoM (*Month-over-Month*).
- 📑 **Ekspor Laporan Resmi**: Download laporan keuangan ke format **PDF**, **Excel (.xlsx)**, dan **CSV**.
- 🎯 **Budgeting & Target Finansial**: Batas anggaran bulanan per kategori dengan indikator peringatan 80% & overbudget, serta target tabungan dengan fitur setor dana dan perayaan konfeti.
- 🔒 **Keamanan & Privasi**: Mode intip/sembunyikan saldo (Privacy Mode), kunci PIN keamanan 6-digit numerik, serta backup & restore data JSON.
- 🗄️ **Database & Cloud Ready**: Arsitektur local-first instan yang siap dihubungkan ke PostgreSQL / Supabase via RLS schema yang telah disertakan.

---

## 🚀 Panduan Hosting ke GitHub & Vercel (Online 24 Jam)

Aplikasi ini telah siap untuk dideploy ke GitHub dan Vercel secara otomatis.

### Langkah 1: Buat Repositori Baru di GitHub
1. Buka [github.com](https://github.com) dan login ke akun Anda.
2. Klik tombol **New Repository** (+).
3. Beri nama repositori, contoh: `akhafin`.
4. Pilih **Public** atau **Private**.
5. **Penting**: Jangan centang *"Initialize this repository with a README"*, karena proyek lokal sudah memiliki file ini.
6. Klik **Create repository**.
7. Salin URL repositori Anda (contoh: `https://github.com/username-anda/akhafin.git`).

---

### Langkah 2: Hubungkan & Push Proyek Lokal ke GitHub
Buka terminal PowerShell pada komputer Anda, lalu jalankan perintah berikut:

```powershell
# Masuk ke folder proyek
cd c:\animasi

# Hubungkan remote repository GitHub Anda (ganti URL dengan URL repositori Anda)
git remote add origin https://github.com/username-anda/akhafin.git

# Pastikan branch bernama main
git branch -M main

# Unggah seluruh kode ke GitHub
git push -u origin main
```

---

### Langkah 3: Deploy Gratis di Vercel (Online 24/7)
1. Buka [vercel.com](https://vercel.com) dan login (disarankan login menggunakan akun **GitHub** Anda).
2. Di dashboard Vercel, klik tombol **"Add New..."** lalu pilih **"Project"**.
3. Cari repositori `akhafin` yang baru Anda buat, lalu klik **"Import"**.
4. Di halaman konfigurasi:
   - **Framework Preset**: *Vite* (terdeteksi otomatis).
   - **Root Directory**: `./` (default).
   - **Build Command**: `npm run build` (sudah terkonfigurasi di `vercel.json`).
   - **Output Directory**: `dist` (default).
5. Klik tombol **"Deploy"**.
6. Dalam hitungan detik, aplikasi Anda sudah online 24 jam dengan URL resmi ber-HTTPS, contoh:
   👉 `https://akhafin.vercel.app`

> Setiap kali Anda melakukan perubahan kode dan menjalankan `git push`, Vercel akan otomatis mengupdate aplikasi Anda secara otomatis tanpa perlu setup ulang!

---

## 📲 Panduan Instalasi di HP, Tablet, dan Laptop (PWA)

Karena AkhaFin adalah **Progressive Web App (PWA)** dengan sertifikat HTTPS dari Vercel, aplikasi dapat langsung diinstal tanpa melalui Play Store atau App Store:

### 1. Di Smartphone / Tablet Android (Google Chrome):
1. Buka tautan Vercel Anda (`https://akhafin.vercel.app`) di **Google Chrome**.
2. Akan muncul banner atau tombol **"Pasang Aplikasi"** di bagian atas aplikasi.
3. Atau klik menu titik tiga (⋮) di kanan atas browser Chrome -> pilih **"Pasang aplikasi"** atau **"Tambahkan ke Layar Utama"**.
4. Ikon AkhaFin akan muncul di layar utama Android dan berjalan dalam mode fullscreen selayaknya aplikasi native.

### 2. Di iPhone / iPad (Safari):
1. Buka tautan Vercel Anda di peramban **Safari**.
2. Ketuk tombol **Bagikan (Share)** yang berupa ikon kotak dengan tanda panah ke atas di bilah bawah.
3. Gulir ke bawah lalu pilih **"Tambahkan ke Layar Utama" (Add to Home Screen)**.
4. Ketuk **"Tambah"** di sudut kanan atas.
5. AkhaFin akan terpasang di layar utama iPhone Anda tanpa URL bar.

### 3. Di Laptop / PC (Chrome / Edge / Windows / Mac):
1. Buka tautan di Google Chrome atau Microsoft Edge.
2. Di bilah URL (kanan atas), klik ikon **Install / Pasang AkhaFin** (ikon komputer dengan panah bawah).
3. Klik **Install**.
4. Aplikasi akan terbuka di jendela tersendiri layaknya software desktop.

---

## 💻 Menjalankan di Komputer Lokal

```powershell
# Jalankan development server
cd c:\animasi
npm run dev

# Buka di browser
# http://localhost:5173/
```

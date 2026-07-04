# CAPS Online

Asesmen gaya komunikasi C.A.P.S. (Controller, Analyzer, Promotor, Supporter) berbasis model David Merrill, untuk HCR.ID. Peserta mengerjakan 18 butir melalui login, sistem menilai otomatis, dan fasilitator merilis laporan PDF berisi profil gaya komunikasi beserta panduan pendekatan bagi atasan.

Dibangun dengan Next.js (App Router), Supabase (PostgreSQL, Auth, RLS), dan disebar melalui Vercel.

## Kemampuan

Peserta masuk lewat jalur khusus, mengerjakan asesmen dalam jendela waktu batch, dan jawabannya tersimpan bertahap sehingga tahan putus koneksi. Fasilitator memiliki panel terpisah untuk membuat batch berjadwal, membuat akun peserta (satu per satu, tempel massal, atau generate otomatis hingga 300 akun), memantau progres, menangani profil garis batas, dan merilis laporan. Sistem dirancang melayani minimal 200 peserta serentak.

## Arsitektur

Kode di GitHub memicu deploy otomatis ke Vercel setiap push. Frontend dan API berjalan sebagai fungsi serverless di Vercel. Data, autentikasi, dan keamanan baris ditangani Supabase. Laporan PDF dibuat di sisi server memakai @react-pdf/renderer.

Skoring berjalan sepenuhnya di server dengan service role. Pemetaan jawaban ke dimensi tidak pernah dikirim ke browser peserta, jadi hasil tidak bisa direkayasa dari sisi klien.

## Prasyarat

Node.js 18.17 atau lebih baru, akun Supabase, akun Vercel, dan akun GitHub.

## Langkah 1 — Siapkan Supabase

Buat proyek baru di Supabase. Setelah proyek siap, buka SQL Editor dan jalankan berkas migrasi secara berurutan:

1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_rls.sql`
3. `supabase/migrations/003_seed_questions.sql`
4. `supabase/migrations/004_functions.sql`

Lalu buat admin pertama dengan mengikuti petunjuk di `supabase/seed_admin.sql`.

Catat tiga nilai dari Project Settings > API: Project URL, anon public key, dan service_role key.

## Langkah 2 — Jalankan secara lokal

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local` dengan nilai dari Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Jalankan:

```bash
npm run dev
```

Buka `http://localhost:3000`. Peserta masuk lewat `/tes/login`, admin lewat `/admin/login`.

## Langkah 3 — Deploy ke Vercel

Dorong kode ke repositori GitHub, lalu impor repositori itu di Vercel. Pada pengaturan proyek Vercel, tambahkan tiga variabel lingkungan yang sama seperti di `.env.local`. Vercel akan otomatis membangun dan menyebar. Setiap push berikutnya memicu deploy baru.

Region sudah diatur ke Singapura (`sin1`) di `vercel.json` untuk latensi terbaik bagi pengguna di Indonesia.

## Menyiapkan 200 pengguna serentak

Fungsi serverless membuka banyak koneksi singkat ke database. PostgreSQL punya batas koneksi langsung, jadi gunakan connection pooler Supabase agar tidak jenuh saat beban puncak.

Di Supabase, buka Project Settings > Database dan gunakan connection string mode Transaction (port 6543) melalui pooler, bukan koneksi langsung port 5432. Klien Supabase JS yang dipakai aplikasi ini sudah melalui endpoint API yang terkelola, namun bila Anda menambahkan koneksi database langsung, pastikan memakai pooler.

Praktik pendukung saat sesi besar: jadwalkan beberapa batch pada waktu berbeda bila memungkinkan, dan aktifkan batch tepat sebelum sesi dimulai.

## Alur penggunaan

Fasilitator membuat batch dengan jendela waktu, lalu membuat akun peserta dan menautkannya ke batch. Saat generate massal, salin daftar kredensial yang muncul karena password acak hanya ditampilkan sekali. Bagikan username dan password ke peserta.

Peserta masuk, mengerjakan 18 butir, dan mengirim. Bila skor seri pada salah satu sumbu, hasil ditandai sebagai profil garis batas dan menunggu fasilitator menetapkan tipe final. Setelah tipe pasti, fasilitator merilis dan mengunduh laporan PDF.

## Struktur proyek

```
src/
  app/
    tes/            Modul peserta (login, landing, kerjakan, selesai)
    admin/          Modul admin (login, dashboard, batch, peserta, hasil)
    api/            Endpoint server (submit, admin, laporan PDF)
  components/       Komponen bersama (Logo, Modal, AdminSidebar)
  lib/
    scoring.ts      Mesin skoring CAPS
    konten-caps.ts  Konten laporan per tipe (dapat disunting)
    supabase/       Klien Supabase (browser, server, admin)
    auth.ts         Otorisasi admin
  middleware.ts     Proteksi routing berbasis peran
supabase/
  migrations/       Skema, RLS, seed soal, fungsi
  seed_admin.sql    Pembuatan admin pertama
```

## Menyunting konten laporan

Seluruh teks laporan per tipe ada di `src/lib/konten-caps.ts`. Karakteristik, situasi kerja, saran pengembangan, dan panduan bagi atasan bisa disunting di sana tanpa menyentuh kode PDF. Perubahan langsung tercermin di laporan yang dibuat berikutnya.

## Keamanan

Password peserta disimpan sebagai hash oleh Supabase Auth. Row Level Security memastikan peserta hanya mengakses datanya sendiri dan tidak dapat melihat hasil. Rute admin dilindungi ganda: middleware memeriksa peran sebelum halaman dimuat, dan setiap endpoint admin memverifikasi ulang peran di server. Service role key hanya dipakai di server dan tidak pernah terekspos ke browser.

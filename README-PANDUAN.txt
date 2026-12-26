# Sistem Kas RT Online - Puri Arraya Blok.7

## Isi paket
- `index.html`: aplikasi web admin + portal warga.
- `setup-online.sql`: migrasi lanjutan database.
- `supabase/functions/portal-summary/index.ts`: Edge Function portal dengan pembatasan percobaan password.

## Penting
Aplikasi ini belum siap dipublikasikan hanya dengan upload HTML. Selesaikan langkah konfigurasi di bawah terlebih dahulu.

## 1. Konfigurasi HTML
Buka `index.html` dengan editor teks, cari:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

Project URL dan publishable key sudah diisikan berdasarkan informasi yang Anda berikan. Periksa kembali sebelum deploy.

Jangan masukkan `sb_secret_...` atau service_role key ke HTML.

## 2. Jalankan migrasi SQL
Di Supabase > SQL Editor > New query, jalankan seluruh isi `setup-online.sql`.
Jalankan satu kali setelah SQL tahap awal yang sudah dibuat sebelumnya.

Migrasi ini:
- Menambah metode `other` dan kolom penerima nota.
- Membuat saldo awal bulanan.
- Membuat RPC transaksi pembayaran atomik.
- Menambahkan tabel rate limit.
- Menutup RPC ringkasan dari akses langsung browser; ringkasan harus melalui Edge Function.

## 3. Deploy Edge Function
Pasang Supabase CLI pada komputer, login, lalu dari folder paket jalankan:

```bash
supabase login
supabase link --project-ref yxwttltukqinxdykabjq
supabase secrets set PORTAL_RATE_SALT="buat-string-acak-panjang-minimal-32-karakter"
supabase functions deploy portal-summary
```

Pastikan secret `SUPABASE_SERVICE_ROLE_KEY` tersedia pada environment Edge Function Supabase (otomatis tersedia pada project Supabase). Jangan pernah memasukkannya ke HTML atau membagikannya.

## 4. Buat password portal
Setelah Edge Function dan migrasi siap:
- Buka aplikasi melalui localhost atau hosting HTTPS.
- Login sebagai admin menggunakan akun Supabase Authentication.
- Buka tab Pengaturan Portal.
- Buat password bersama minimal 10 karakter.

## 5. Hosting
Upload `index.html` ke Netlify setelah konfigurasi selesai. Gunakan HTTPS.
Jangan membuka portal kepada warga sebelum uji login admin, set password, validasi password salah, dan ringkasan publik selesai.

## Catatan fungsi saat ini
Aplikasi menyediakan pengelolaan warga, tagihan, pembayaran, nota, buku kas, saldo awal, rekap iuran, tunggakan, ekspor CSV, dan backup data unduhan.
Fitur restore backup online belum diaktifkan agar tidak berisiko menimpa database tanpa proses validasi.

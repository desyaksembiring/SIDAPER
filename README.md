# SIDAPER (versi aplikasi)

Media pendukung luring Model Supervisi Instruksional Berkelanjutan Berbasis Diferensiasi, Adaptasi, dan Distribusi Peran di Sekolah Dasar.

Proyek ini memakai kode aplikasi yang sama dengan `SIDAPER_v1.10.html`. Proyek ini dapat:

1. dibuka dan diubah di Google AI Studio (Import from GitHub), dan
2. diterbitkan gratis lewat GitHub Pages, lalu dipasang di layar HP seperti aplikasi dan dibuka tanpa sinyal.

## Susunan file

| File | Isi |
| --- | --- |
| `index.html` | Kerangka halaman |
| `src/main.js` | Seluruh perilaku aplikasi |
| `src/style.css` | Warna, huruf, tata letak HP, tablet, dan komputer |
| `src/isi.json` | Semua teks: halaman, delapan fokus, lembar, isian Lembar 4 dan 5C |
| `src/fonts/` | Huruf judul dan isi |
| `public/manifest.webmanifest`, `public/icons/` | Nama, warna, dan ikon aplikasi di layar HP |
| `vite.config.js` | Pengaturan build, termasuk pembuatan `sw.js` agar bisa dibuka tanpa sinyal |
| `.github/workflows/deploy.yml` | Penerbitan otomatis ke GitHub Pages |

## Mengubah isi

Buka `src/isi.json`. Ubah teks di antara tanda kutip saja. Jangan menghapus tanda kutip, koma, atau kurung.

## Menerbitkan sebagai aplikasi (GitHub Pages)

1. Unggah semua isi folder ini ke repositori GitHub bernama `sidaper`, termasuk folder `.github`.
   Bila folder `.github` tidak ikut terunggah, buat lewat **Add file → Create new file**, beri nama `.github/workflows/deploy.yml`, lalu tempelkan isi file itu.
2. Buka **Settings → Pages**. Pada **Source**, pilih **GitHub Actions**.
3. Buka tab **Actions** dan tunggu tanda centang hijau (sekitar 1–2 menit).
4. Alamat aplikasi: `https://NAMA-AKUN.github.io/sidaper/`.

## Memasang di HP

1. Buka alamat aplikasi dengan Chrome saat ada sinyal.
2. Ketuk menu ⋮ → **Tambahkan ke layar utama** atau **Instal aplikasi**.
3. Buka sekali dari ikon SIDAPER selagi masih ada sinyal. Setelah itu aplikasi dapat dibuka tanpa sinyal.

Setiap kali isi diubah dan diterbitkan ulang, HP akan memperbarui aplikasi saat dibuka berikutnya dengan sinyal.

## Aturan yang tidak boleh diubah

1. Tanpa Gemini API atau fitur AI, tanpa login, tanpa server, tanpa database, tanpa analitik.
2. Catatan hanya tersimpan di perangkat (localStorage).
3. Tidak ada skor guru, tidak ada penentuan jalur otomatis, dan Lembar 3 tidak diisi di aplikasi.
4. Lembar 5C tidak diberi tombol PDF atau bagikan.

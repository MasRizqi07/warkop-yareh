# Catatan pemeliharaan proyek

[Indeks](../README.md) · [Rencana](../../IMPLEMENTATION_PLAN.md) · [Bukti QA](LOCAL_QA.md)

## Peninjauan 28 Desember 2026

Cakupan mencakup situs pengunjung, portal staf, API, paket bersama, skema, workflow, pengujian dan berkas yang ditampilkan GitHub. [Peta dokumentasi](../README.md) memisahkan panduan kerja dengan catatan pemeriksaan terdahulu.

| Risiko pengulangan | Cara mendeteksi | Tindakan |
|---|---|---|
| Data tes terlihat seperti fakta cabang | Bandingkan profil publik dan simulasi. Periksa nama cabang, menu, foto, judul dan manifest | Pertahankan pemisahan profil. Tautkan bukti pemilik sebelum publikasi |
| Perubahan status hanya terjadi di browser | Muat ulang halaman dan baca kembali hasil dari API | Pertahankan pengujian PostgreSQL dan pemeriksaan lintas peran |
| Pengujian saling mengubah stok atau shift | Bandingkan jejak pesanan, urutan tes dan target database | Jalankan berurutan atau sediakan database terpisah |
| Gambar atau tautan rusak setelah pemindahan | Jalankan `pnpm test:docs` dan buka pratinjau di kedua ukuran | Perbarui gambar lewat Chromium bersama perubahan rute |
| Hasil lokal dianggap bukti rilis | Periksa SHA, asal build, target dan identitas yang dikembalikan | Catat hasil CI, staging, persetujuan dan pemeriksaan publik secara terpisah |

## Panduan untuk pemelihara

Pemeriksaan khusus proyek sudah tersedia sebagai skrip versi repositori. Pertahankan satu jalur melalui [panduan pengembangan](../DEVELOPMENT_GUIDE.md), [pengatur profil](../../scripts/profile.mjs) dan [CI](../../.github/workflows/ci.yml). Tidak perlu menyalin konfigurasi asisten milik pengembang ke repo. Untuk audit berikutnya, mulai dari checkout aktif dan data cabang terkini. Pakai arsip untuk menelusuri alasan keputusan lama.

Periksa skema dan efek samping setiap perubahan backend. Verifikasi perilaku di browser, termasuk keadaan kosong dan permintaan gagal. Simpan catatan tanpa cookie, rahasia layanan atau data pelanggan.

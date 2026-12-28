# Rencana implementasi pengalaman pengunjung

[Indeks](README.md) · [Rencana platform](../IMPLEMENTATION_PLAN.md) · [Panduan desain](../DESIGN.md)

**29 Desember 2026** · Situs informasi Warkop Ya'reh Surabaya

## Tujuan

Pengunjung bisa mengenali papan toko dari jalan, memilih cabang, melihat bagian dalam, memeriksa ketersediaan menu dan membuka rute tanpa masuk akun. Pertahankan dua cabang, jam buka, nama, kontak dan kebijakan transaksi dari [sumber data cabang](business/BUSINESS_TRUTH.md). Ukur keberhasilan dengan tindakan yang dapat diselesaikan, termasuk saat koneksi API terputus.

## Sumber dan keputusan publikasi

| Sumber yang diberikan | Keputusan | Batas |
|---|---|---|
| Foto depan malam dan foto sofa meja 8 | Pengguna mengizinkan kedua foto untuk Jetis Kulon pada 29 Desember 2026. Pakai di beranda, galeri dan informasi Jetis. | Jangan memakai gambar ini sebagai foto Prapen. Tampilkan bagian papan nama pada foto depan. |
| Video review berdurasi sekitar satu menit | Referensi tata ruang, papan, suasana dan urutan dari jalan ke meja | Tanpa video, audio atau cuplikan yang dipublikasikan |
| Foto ruang ramai, tangkapan tampak depan dari Google | Referensi internal | Pengunjung, layar laptop dan materi peta tidak masuk galeri |
| Foto menu bertanggal 6 Desember 2025 | Cocokkan dengan [transkripsi internal](evidence/MENU_TRANSCRIPTION_DRAFT.md). Ada variasi nasi dan non-nasi, mi, pelengkap dan camilan. | Foto tidak menetapkan harga saat ini, cabang, stok atau izin penjualan. Hindari menyimpulkan kolom yang tertutup pantulan. |
| Profil Instagram yang diberikan | Tautan @warkopyareh2prapen pada informasi Prapen | Nomor 39 konsisten. Kode pos 60329 di salinan profil berbeda dengan 60239 pada data cabang. Tahan perubahan sampai diverifikasi. Jangan mengekstrapolasi usia usaha, WhatsApp atau status resmi akun. |
| Cuplikan Maps dan ulasan | Prioritaskan alamat, jam, arah, kontak dan informasi tempat duduk | Perbedaan jumlah ulasan dan skor menunjukkan snapshot berlainan. Pengalaman individu tentang parkir, musik, toilet dan Wi-Fi tidak membuktikan fasilitas atau jaminan layanan. |
| Dua riwayat audit yang dilampirkan | Gunakan pemisahan data cabang, bukti rilis per versi dan batas simulasi | Angka tes dan hasil deployment lama hanya berlaku pada SHA asalnya |

## Urutan kerja dan kriteria penerimaan

| Tahap | Pekerjaan | Bukti penerimaan |
|---|---|---|
| 1. Inventaris | Periksa lima gambar, video dan dua teks. Pisahkan berkas sumber dari foto web. | Hanya dua foto Jetis Kulon masuk aset publik. Tidak ada data pelanggan, harga lama atau video di bundel. |
| 2. Beranda | Pertahankan emblem, warna kopi, krem dan amber. Terapkan tipografi papan toko, foto malam, pratinjau interior dan navigasi dua gambar. | Pengunjung bisa melihat detail gambar, membuka menu atau mencapai rute dalam dua tindakan dari beranda. |
| 3. Cabang | Kaitkan rute, salin alamat, menu, kontak dan galeri dengan cabang yang benar. | Jetis tanpa telepon. Hanya Prapen memiliki telepon dan tautan Instagram. Plus Code tetap menjadi tujuan peta. |
| 4. Galeri | Pakai dua gambar terkurasi dan pertahankan pemeriksaan kelayakan gambar dari API. Tambahkan tampilan besar dengan kontrol fokus, keyboard dan tombol tutup. | Pengunjung dapat beralih foto, menutup dengan Escape dan kembali ke pemicu. Gangguan API tidak menghapus foto yang diizinkan. |
| 5. Menu dan informasi | Bedakan belum terbit, cabang tidak tersedia dan gangguan jaringan. Sediakan alamat dan cara menghubungi cabang. Perbarui halaman tentang dan kontak. | Pindah cabang tidak memindahkan kontak atau harga. UI publik tetap tanpa checkout. |
| 6. Gerak dan perangkat | Transisi singkat untuk perubahan yang dipicu pengguna. Hormati pengurangan gerak dan fokus. Cek layar 320 sampai 1440 px dan kedua tema. | Tidak ada geser horizontal, fokus tersembunyi atau kontrol yang bergantung pada hover. |
| 7. Pemeriksaan akhir | Uji unit, build publik, Playwright Chromium dan WebKit, pemeriksaan axe, audit bisnis, tautan dan screenshot. | Simpan hasil per pemeriksaan dan perbarui [galeri](screenshots/README.md). Pisahkan bukti lokal dari CI dan peluncuran. |

## Aset yang masuk ke situs

Persetujuan tambahan 29 Desember 2026 mencakup pemotongan salinan web. Foto depan sama persis dengan arsip `unnamed.webp` yang ditandai dalam [registri bukti](evidence/EVIDENCE_REGISTRY.md). Hanya salinan yang sudah dipotong boleh masuk situs. Bingkai CSS saja masih memungkinkan pengunduhan gambar lengkap lewat URL.

| File web | Pemrosesan | Ukuran |
|---|---|---|
| [Papan Jetis](../apps/web/public/jetis/papan-jetis.webp) | Ambil 765 × 820 piksel dari sudut kiri atas. Buang 200 piksel terbawah yang memuat wajah. | 102.422 byte |
| [Meja 8](../apps/web/public/jetis/sofa-8.webp) | Pertahankan bidang asli 574 × 1020 piksel. | 47.370 byte |

Keduanya disimpan ulang sebagai WebP tanpa EXIF, XMP atau IPTC. Foto sumber tetap di luar folder publik. [Tes kontrak](../scripts/production-contracts.test.mjs) memeriksa daftar nama dan SHA-256 kedua salinan. Bila perlu mengganti foto, periksa ulang izin dan gambar hasil akhir sebelum memperbarui nilai di tes. Jangan mengubah nilai hanya untuk meloloskan pemeriksaan.

[Komponen foto](../apps/web/src/components/JetisPhotos.tsx) menyimpan satu indeks dengan waktu dan ruang tambahan O(1) untuk berpindah gambar. Daftar foto tambahan dari API dirender dalam waktu dan ruang O(n) untuk n foto. Dua foto lokal berukuran total 149.792 byte sebelum optimasi responsif Next.js. Keduanya tetap bisa dimuat saat API gagal, tetapi perubahan izin memerlukan build ulang.

## Pemeliharaan dan pemulihan

Pengelola konten memeriksa kembali izin, sumber, cabang dan tanggal sebelum menambah foto. Bila izin ditarik, hapus aset dan rujukannya dari katalog lokal dan screenshot, ganti pratinjau, perbarui build dan pastikan cache lama tidak menyajikannya. Cabang baru, revisi harga dan perubahan nomor memerlukan bukti terpisah. Kontrak publikasi API, basis data, panel admin dan izin pembayaran tetap berlaku.

Persiapan berikutnya mencakup bukti menu terkini per cabang, foto Prapen berizin, pengecekan tujuan Instagram dan peta di perangkat fisik, pengujian pembaca layar dan persetujuan rilis sesuai [prosedur deployment](deployment.md).

## Hasil lokal 29 Desember 2026

Pengujian memakai perubahan lokal di atas `ae70edd`, Node 24.20.0 dan profil publik. Lihat cara mengulangnya di [panduan pengembangan](DEVELOPMENT_GUIDE.md). Hasil ini melengkapi [laporan platform 28 Desember](release/LOCAL_QA.md).

| Pemeriksaan | Hasil dan cakupan |
|---|---|
| Build dan analisis statis | 5 dari 5 tugas build selesai. TypeScript dan ESLint web dengan batas nol peringatan lulus. |
| Unit dan kontrak | 116 tes web dan 19 tes admin lulus. Sebelas tes kontrak termasuk pemeriksaan berkas Jetis dan 28 pemeriksaan integritas bisnis lulus. |
| Chromium dan WebKit | 32 skenario per mesin, seluruhnya lulus. Halaman publik dan akses akun diuji dengan dua tema, lebar 320, 375, 390, 600, 768, 1024, 1280 dan 1440 piksel. Pemeriksaan otomatis axe melengkapi uji keyboard dan fokus. |
| Interaksi | Perpindahan gambar, Escape, fokus kembali, pratinjau pada 568 × 320, pemulihan galeri, kontak per cabang dan berbagi lokasi lulus. Tes berbagi memakai pengganti Web Share dan menutup akses clipboard untuk menguji salin manual. Tidak ada pesan yang dikirim. |
| Docker | Dua uji tambahan lulus, satu per mesin. NestJS membaca PostgreSQL 16 dan Redis 7 sementara. Seed memuat dua cabang, tanpa produk dan akun staf. Kedua katalog dan galeri API kosong. Situs menampilkan dua foto lokal. Kontainer dan jaringan uji dilepas. |
| Sumber foto | Hash kedua sumber tetap sama. URL dua salinan web memberikan 200. Kedua URL lama serta permintaan optimasi papan lama pada lebar 640 dan 1920 memberikan 404. |
| Dokumentasi | 18 gambar berubah dan dua gambar tampilan besar ditambahkan. Pemeriksaan meliputi 109 dokumen Markdown dan 73 screenshot. |

Pada putaran Chromium pertama, dua tes gagal karena ilustrasi Tentang melebar 8 piksel pada layar 320 piksel. Batas lebar ilustrasi sekarang mengikuti ruang yang tersedia. Kedua tes lulus setelah perbaikan.

Rangkaian publik memakai respons terkendali untuk skenario kegagalan. Dua uji Docker menggunakan API sebenarnya tanpa intersepsi. Pengujian ini tidak mencakup seluruh simulasi transaksi, pemeriksaan pembaca layar fisik, CI versi baru, staging atau produksi. Transaksi publik tetap nonaktif.

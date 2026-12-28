# Papan menu Warkop Ya'reh

[Beranda](README.md) · [Galeri](docs/screenshots/README.md) · [Pemeriksaan tampilan](docs/release/LOCAL_QA.md)

Pengunjung di jalan perlu menemukan alamat dan membuka peta lewat ponsel. Dua baris bernomor membedakan cabang. Nama besar dan cangkir bergaris mengingatkan pada papan warkop Surabaya. Pemilik memilih mempertahankan emblem lama, palet kopi, krem dan amber, serta memangkas neon, kaca, parallax dan hover magnetik.

![Beranda dengan pilihan tema malam](docs/screenshots/web/home-dark-desktop.png)

## Keputusan desain

| Unsur | Keputusan dan alasan |
|---|---|
| Penekanan | ENERGY 2, RHYTHM 3, MOTION 1 untuk publik. Poster membuka halaman, lalu daftar alamat rapat memudahkan perbandingan. |
| Operasional | 1 / 1 / 1. Staf perlu menemukan tombol di posisi yang konsisten saat antrean berubah. |
| Tipografi | Fraunces membentuk huruf tebal pada judul papan. Karla menjaga alamat panjang mudah dibaca. Plus Jakarta Sans membedakan judul fungsional. Angka harga memakai lebar tabular. |
| Ilustrasi | [Cangkir dan tatakan](apps/web/public/brand/kopi.svg) memberi ciri warkop tanpa menyiratkan foto produk atau lokasi. [Emblem](apps/web/public/brand/emblem.svg) tetap menjadi identitas navigasi. |
| Ruang | Lebar konten 90% hingga 1160 px. Garis memisahkan alamat sehingga rute selalu sejajar. Formulir akun dibatasi 28rem supaya label dekat dengan isian. |
| Tindakan | Amber memandu ke pilihan cabang. Pin menandai lokasi, ikon buku menandai menu, dan ikon matahari atau bulan mengganti tema. Label tetap menjelaskan tindakan. |
| Gerak | Papan tetap diam. Garis bawah, batas, fokus dan perubahan isi tombol memberi umpan balik. Hormati pengaturan pengurangan gerak perangkat. |
| Bentuk | Bingkai poster lebih lebar dari sudut tombol. Garis pemisah menggantikan kartu pada daftar cabang. Kontrol tema berbentuk lingkaran untuk ikon tunggal. |

## Token tampilan publik

| Token | Terang | Gelap | Fungsi |
|---|---|---|---|
| `--paper` | `#fbf5e8` | `#201710` | Latar pembacaan |
| `--ink` | `#351e15` | `#fff0d6` | Judul dan isi |
| `--muted-ink` | `#674d3c` | `#ddc8ae` | Alamat dan keterangan |
| `--action` | `#83431a` | `#ffbb57` | Tautan dan fokus |
| `--roast`, `--milk`, `--honey` | `#321c13`, `#fff1d6`, `#ffb447` | Sama | Papan utama dan tindakan |

[Aturan CSS](apps/web/src/app/board.css) memindahkan navigasi ke bawah saat baris atas tidak lagi muat di 62rem. Di bawah 46rem gambar berpindah ke bawah judul. Pada 34rem tombol rute mengikuti alamat. Sisakan ruang untuk navigasi dan safe area di bagian bawah.

## Isi dan akses

Gunakan satu judul utama. Tulis nama cabang di tindakan yang membuka rute. Jetis Kulon tidak memiliki nomor terverifikasi. Bedakan belum terbit, gagal dimuat, pencarian kosong dan cabang hilang. Tautan tetap bisa dijangkau dengan keyboard, dan label formulir tetap terlihat saat pengguna mengetik.

[Data cabang](packages/types/index.ts) · [Matriks staf](docs/phase-completion/ADMIN_ROUTE_MATRIX.md) · [Tes publik](apps/web/e2e/public.e2e.ts)

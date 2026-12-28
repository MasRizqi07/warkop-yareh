# Papan menu Warkop Ya'reh

[Beranda](README.md) · [Galeri](docs/screenshots/README.md) · [Pemeriksaan tampilan](docs/release/LOCAL_QA.md)

Pengunjung di jalan perlu mengenali papan nama dan membuka peta lewat ponsel. Foto depan malam dan meja nomor 8 menunjukkan Jetis Kulon. Dua baris bernomor membedakan alamat dan rute. Emblem lama, huruf tebal dan warna kopi, krem dan amber mempertahankan gaya papan warkop Surabaya.

![Beranda dengan pilihan tema malam](docs/screenshots/web/home-dark-desktop.png)

## Keputusan desain

| Unsur | Keputusan dan alasan |
|---|---|
| Penekanan | Nama, jam buka dan pilihan cabang mendahului foto di ponsel. Pada layar lebar, foto berjajar dengan nama. |
| Operasional | 1 / 1 / 1. Staf perlu menemukan tombol di posisi yang konsisten saat antrean berubah. |
| Tipografi | Fraunces membentuk huruf tebal pada judul papan. Karla menjaga alamat panjang mudah dibaca. Plus Jakarta Sans membedakan judul fungsional. Angka harga memakai lebar tabular. |
| Ilustrasi | [Cangkir dan tatakan](apps/web/public/brand/kopi.svg) berada di halaman Tentang. [Emblem](apps/web/public/brand/emblem.svg) tetap menjadi identitas navigasi. |
| Ruang | Lebar konten 90% hingga 1160 px. Garis memisahkan alamat sehingga rute selalu sejajar. Formulir akun dibatasi 28rem supaya label dekat dengan isian. |
| Tindakan | Tombol penuh memilih cabang. Garis luar menandai menu. Tombol amber pada detail cabang membuka peta. Salin alamat dan Bagikan lokasi tetap berlabel teks. |
| Gerak | Transisi foto 260 ms. Pengunjung menentukan kapan foto berganti. Matikan gerak bila perangkat meminta pengurangan animasi. |
| Foto | Bingkai lengkung memusatkan foto pada papan toko. Pratinjau kecil mengganti foto utama. Di tampilan besar, panah mengganti gambar dan Escape mengembalikan fokus ke tombol asal. |

## Token tampilan publik

| Token | Terang | Gelap | Fungsi |
|---|---|---|---|
| `--paper` | `#fbf5e8` | `#201710` | Latar pembacaan |
| `--ink` | `#351e15` | `#fff0d6` | Judul dan isi |
| `--muted-ink` | `#674d3c` | `#ddc8ae` | Alamat dan keterangan |
| `--action` | `#83431a` | `#ffbb57` | Tautan dan fokus |
| `--print` | `#ab461d` | `#ffb758` | Nama, jam dan nomor cabang |
| `--oat` | `#f4e9d4` | `#2b2019` | Daftar cabang dan informasi kunjungan |
| `--roast`, `--milk`, `--honey` | `#321c13`, `#fff1d6`, `#ffb447` | Sama | Papan utama dan tindakan |

[Aturan CSS](apps/web/src/app/board.css) memindahkan navigasi ke bawah saat baris atas tidak lagi muat di 62rem. Di bawah 46rem gambar berpindah ke bawah judul. Pada 34rem tombol rute mengikuti alamat. Sisakan ruang untuk navigasi dan safe area di bagian bawah.

## Isi dan akses

Gunakan satu judul utama. Tulis nama cabang di tindakan yang membuka rute. Jetis Kulon tidak memiliki nomor terverifikasi. Bedakan belum terbit, gagal dimuat, pencarian kosong dan cabang hilang. Tautan tetap bisa dijangkau dengan keyboard, dan label formulir tetap terlihat saat pengguna mengetik.

[Sumber dan izin foto](docs/REDESIGN.md) · [Gaya halaman pengunjung](apps/web/src/app/%28marketing%29/storefront.css) · [Data cabang](packages/types/index.ts) · [Matriks staf](docs/phase-completion/ADMIN_ROUTE_MATRIX.md) · [Tes publik](apps/web/e2e/public.e2e.ts)

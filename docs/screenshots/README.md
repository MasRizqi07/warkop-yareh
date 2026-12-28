# Galeri Warkop Ya'reh

[README](../../README.md) · [Cara mengambil ulang gambar](../DEVELOPMENT_GUIDE.md) · [Portal staf](admin/README.md) · [Catatan QA](../release/LOCAL_QA.md)

Gambar diambil langsung dari Chromium lokal. Klik nama halaman untuk membuka versi desktop atau pilih tautan ponsel. Halaman yang memakai data simulasi dikelompokkan terpisah.

[![Papan cabang di beranda](web/home-desktop.png)](web/home-desktop.png)

## Situs dan akses akun

Lebar desktop 1280 px. Pratinjau ponsel memperlihatkan area layar 390 × 844 px, termasuk navigasi tetap. Saat pengambilan gambar, API uji mengembalikan katalog kosong dan tidak memasok foto tambahan. Dua [foto Jetis Kulon yang disetujui](../REDESIGN.md) tersedia langsung di situs.

| Desktop | Ponsel | Tampilan |
|---|---|---|
| [Beranda](web/home-desktop.png) | [Ponsel](web/home-mobile.png) | Pilih cabang atau buka menu |
| [Beranda malam](web/home-dark-desktop.png) | [Ponsel](web/home-dark-mobile.png) | Tema tersimpan setelah muat ulang |
| [Daftar cabang](web/outlets-desktop.png) | [Ponsel](web/outlets-mobile.png) | Bandingkan alamat dan buka menu cabang |
| [Jetis Kulon](web/jetis-kulon-desktop.png) | [Ponsel](web/jetis-kulon-mobile.png) | Salin alamat, bagikan lokasi dan lihat foto |
| [Prapen](web/prapen-desktop.png) | [Ponsel](web/prapen-mobile.png) | Bagikan lokasi, telepon atau buka Instagram Prapen |
| [Menu](web/menu-desktop.png) | [Ponsel](web/menu-mobile.png) | Menu cabang belum terbit |
| [Galeri](web/gallery-desktop.png) | [Ponsel](web/gallery-mobile.png) | Perbesar foto papan nama dan meja 8 Jetis Kulon |
| [Foto diperbesar](web/viewer-desktop.png) | [Ponsel](web/viewer-mobile.png) | Lihat meja 8, ganti foto dan tutup dengan Escape |
| [Kontak](web/contact-desktop.png) | [Ponsel](web/contact-mobile.png) | Nomor telepon hanya untuk Prapen |
| [Tentang](web/about-desktop.png) | [Ponsel](web/about-mobile.png) | Lokasi dan layanan cabang |
| [Masuk](web/login-desktop.png) | [Ponsel](web/login-mobile.png) | Email dan kata sandi |
| [Daftar](web/register-desktop.png) | [Ponsel](web/register-mobile.png) | Nomor opsional dan persetujuan terpisah |
| [Kode email](web/otp-desktop.png) | [Ponsel](web/otp-mobile.png) | Permintaan kode sekali pakai |
| [Koneksi terputus](web/offline.png) | Halaman statis | Akses cadangan dari service worker dan tujuan `/offline` |

| Prapen | Tema malam | Masuk |
|---|---|---|
| ![Alamat dan telepon Prapen](web/prapen-mobile.png) | ![Papan kopi dalam tema gelap](web/home-dark-mobile.png) | ![Pilihan masuk ke akun](web/login-mobile.png) |

## Transaksi simulasi

Semua gambar pada bagian ini memakai cabang Browser Test Cafe. Produk dan nominal adalah data sintetis. Penyedia pembayaran dan email dijalankan melalui pengganti lokal. Pengunjung situs publik tidak bisa membuat pesanan baru.

| Desktop | Ponsel | Tampilan |
|---|---|---|
| [Keranjang](customer/cart-desktop.png) | [Ponsel](customer/cart-mobile.png) | Estimasi harga tamu dari server |
| [Meja](customer/table-desktop.png) | [Ponsel](customer/table-mobile.png) | Hasil pemindaian QR uji, menu dan panggilan staf |
| [Checkout](customer/checkout-desktop.png) | [Ponsel](customer/checkout-mobile.png) | Ringkasan sebelum pengajuan pesanan |
| [Akun](customer/account-desktop.png) | [Ponsel](customer/account-mobile.png) | Profil akun pelanggan sintetis |
| [Pesanan](customer/orders-desktop.png) | [Ponsel](customer/orders-mobile.png) | Cari pesanan lewat ID |
| [Pelacakan](customer/track-desktop.png) | [Ponsel](customer/track-mobile.png) | Status tersimpan dan struk digital |
| [Ulasan](customer/review-desktop.png) | [Ponsel](customer/review-mobile.png) | Status menunggu, formulir terkunci sampai selesai |

| Meja uji | Pesanan | Status server |
|---|---|---|
| ![Menu di meja uji](customer/table-mobile.png) | ![Checkout simulasi](customer/checkout-mobile.png) | ![Status pesanan yang belum dibayar](customer/track-mobile.png) |

## Portal staf

[![Kasir dengan data simulasi](admin/pos-desktop.png)](admin/README.md)

[Semua 16 tampilan staf, masing-masing pada desktop dan ponsel](admin/README.md). Lihat juga [siapa yang boleh membukanya](../phase-completion/ADMIN_ROUTE_MATRIX.md).

## Rute tanpa tampilan tetap

`/profile` menuju akun dan `/auth` menuju login. QR yang valid membuka halaman meja. Detail pesanan dan callback status pembayaran menuju pelacakan atau daftar pesanan. Callback autentikasi memproses sesi. Galeri tidak menyimpan layar perantara yang memuat kode sekali pakai, cookie, token atau situs penyedia eksternal.

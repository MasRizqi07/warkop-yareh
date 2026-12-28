# Warkop Ya'reh

Dua tempat ngopi 24 jam di Surabaya. Pengunjung bisa memilih Jetis Kulon atau Prapen, membuka rute, melihat kontak yang tersedia dan memeriksa menu cabang. Staf mengelola konten dan operasional lewat portal tersendiri.

[Galeri halaman](docs/screenshots/README.md) · [Rencana dan QA tampilan baru](docs/REDESIGN.md) · [Jalankan di komputer sendiri](docs/DEVELOPMENT_GUIDE.md) · [QA platform](docs/release/LOCAL_QA.md) · [Panduan repositori](docs/README.md)

[![Beranda dengan papan nama Jetis Kulon pada malam hari, foto meja 8 dan rute dua cabang](docs/screenshots/web/home-desktop.png)](docs/screenshots/web/home-desktop.png)

> [!IMPORTANT]
> **Transaksi publik tetap mati.** Gambar portal, keranjang dan pesanan berasal dari simulasi lokal. Nama produk, harga, akun, stok dan penjualan di sana hanya data uji. Lihat [syarat pembukaan layanan](docs/phase-completion/OWNER_DATA_CHECKLIST.md).

## Pilih cabang dari ponsel

| Beranda | Prapen | Menu cabang |
|---|---|---|
| [![Beranda ponsel dengan navigasi bawah](docs/screenshots/web/home-mobile.png)](docs/screenshots/web/home-mobile.png) | [![Detail Prapen dan akses ke Maps](docs/screenshots/web/prapen-mobile.png)](docs/screenshots/web/prapen-mobile.png) | [![Pilihan menu saat daftar harga belum terbit](docs/screenshots/web/menu-mobile.png)](docs/screenshots/web/menu-mobile.png) |

| Cabang | Alamat | Plus Code |
|---|---|---|
| Jetis Kulon | Jl. Raya Jetis Kulon I No.38, Wonokromo | [MPVJ+2G](https://www.google.com/maps/search/?api=1&query=MPVJ%2B2G%20Wonokromo%2C%20Surabaya%2C%20Jawa%20Timur) |
| Prapen | Jl. Raya Prapen No.39, Tenggilis Mejoyo | [MQM3+XJ](https://www.google.com/maps/search/?api=1&query=MQM3%2BXJ%20Prapen%2C%20Surabaya%2C%20Jawa%20Timur) |

Dari halaman cabang, pilih **Bagikan lokasi** untuk membuka pilihan berbagi perangkat. Jika fitur itu tidak tersedia, situs menawarkan tautan peta untuk disalin. Nomor telepon terverifikasi dan [Instagram Prapen](https://www.instagram.com/warkopyareh2prapen/) hanya ditampilkan pada informasi Prapen.

Kedua foto di [galeri](docs/screenshots/web/gallery-desktop.png) berasal dari Jetis Kulon. Buka foto, gunakan panah untuk berpindah, lalu tekan Escape atau tombol tutup. Ilustrasi cangkir orisinal ada di [Tentang](docs/screenshots/web/about-desktop.png). [Catatan verifikasi cabang](docs/business/BUSINESS_TRUTH.md) membedakan kisaran pengeluaran dari harga per produk.

## Portal staf

[![Ringkasan operasional dari data simulasi lokal](docs/screenshots/admin/overview-desktop.png)](docs/screenshots/admin/README.md)

[Galeri staf](docs/screenshots/admin/README.md) memuat tampilan kasir, shift, dapur, meja, stok, konten dan laporan. [Matriks akses](docs/phase-completion/ADMIN_ROUTE_MATRIX.md) menjelaskan peran yang bisa membuka setiap halaman.

## Menjalankan proyek

Gunakan Node.js dari [`.node-version`](.node-version) dan pnpm 9.0.0. Untuk mencoba situs informasi dengan konfigurasi lokal, jalankan dari akar repositori.

```sh
pnpm install --frozen-lockfile
pnpm --filter @warkop-yareh/database db:generate
node scripts/profile.mjs public build
pnpm --filter @warkop-yareh/web exec next start --hostname 127.0.0.1 --port 3006
```

Buka [beranda lokal](http://127.0.0.1:3006). Alamat dan rute tersedia dari data terverifikasi. Profil ini mencari API di port 4006. Tanpa API, menu dan galeri menampilkan pesan pemulihan. Hentikan server manual sebelum menjalankan Playwright. [Panduan pengembangan](docs/DEVELOPMENT_GUIDE.md) mencakup Docker, migrasi, API uji, dua mesin browser dan pengambilan gambar.

## Aliran data

```mermaid
flowchart LR
    V[Data cabang terverifikasi] --> W[Web pelanggan]
    W -->|Menu, akun, pesanan| A[NestJS API]
    S[Portal staf] -->|Sesi dan peran| A
    A -->|Prisma dan RLS| D[(PostgreSQL)]
    A --> R[(Redis)]
    A -. Simulasi lokal .-> T[Transport pembayaran dan email uji]
```

| Bagian | Titik masuk | Tanggung jawab |
|---|---|---|
| Pelanggan | [apps/web](apps/web/README.md) | Next.js, navigasi, katalog, sesi, PWA dan status pesanan |
| Staf | [apps/admin](apps/admin/README.md) | Next.js, akses per peran, data cabang dan pekerjaan kasir |
| API | [apps/api](apps/api/README.md) | NestJS, otorisasi, harga, transaksi dan rekonsiliasi |
| Data | [Skema](packages/database/prisma/schema.prisma) · [Migrasi](packages/database/prisma/migrations) | PostgreSQL dan Prisma |
| Bersama | [Tipe](packages/types/index.ts) · [Tema](packages/ui/src/theme.css) | Kontrak, cabang, kemampuan aplikasi dan komponen |

## Pemeriksaan sebelum rilis

[Implementasi F0 sampai F7](IMPLEMENTATION_PLAN.md) · [Keputusan produk](PRD.md) · [Sistem desain](DESIGN.md) · [Prosedur rilis](docs/deployment.md)

Tes lokal, CI pada SHA tertentu, pemeriksaan staging dan persetujuan production dicatat terpisah. Riwayat audit dapat ditelusuri lewat [indeks dokumentasi](docs/README.md).

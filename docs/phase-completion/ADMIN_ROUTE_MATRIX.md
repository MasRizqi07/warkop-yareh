# Portal staf Warkop Ya'reh

Pemetaan lokal 27 Desember 2026. [Daftar rute dan peran](../../apps/admin/src/lib/access.ts) membatasi navigasi dan akses langsung. [Pemeriksaan sesi](../../apps/admin/src/components/auth/admin-session-boundary.tsx) membaca profil saat rute berubah dan saat tab aktif kembali. Otorisasi data tetap berlaku di API.

## Peran dan cabang

| Grup | Peran yang diizinkan |
| --- | --- |
| Katalog | ADMIN, SUPERADMIN |
| Redaksi | Katalog dan OWNER |
| Pengelola | Redaksi dan MANAGER |
| Kasir | Pengelola dan CASHIER |
| Layanan | Kasir dan STAFF |
| Staf | Layanan dan KITCHEN |

Akun CUSTOMER dan peran yang tidak dikenal tidak dapat membuka portal. Untuk operasi cabang, ADMIN dan SUPERADMIN bisa mengelola lebih dari satu cabang. Ini diperlukan untuk membandingkan harga antarcabang dan membaca penjualan gabungan. Peran lainnya, termasuk OWNER, mengikuti penugasan akun. Penugasan yang hilang atau kedaluwarsa menghentikan pemuatan lingkup cabang. Lihat [aturan API](../../apps/api/src/common/authorization/branch-access.ts) dan [cakupan klien](../../apps/admin/src/lib/operations-api.ts).

## Rute, tindakan, dan kontrak

Endpoint menggunakan awalan `/api/v1`. Setiap baris menunjukkan akses di portal. Periksa juga pengendali API saat menambah klien lain.

| Rute | Siapa | Tindakan dan batas | Endpoint utama |
| --- | --- | --- | --- |
| [Masuk](../../apps/admin/src/app/login/page.tsx) | Semua, masuk khusus staf | Tujuan kembali harus cocok dengan daftar rute yang diizinkan | `auth/login`, `auth/refresh`, `auth/me`, `auth/logout` |
| `/` | Staf | Delapan pesanan terakhir dan stok kritis di satu cabang. Pendapatan khusus pengelola saat analitik aktif | `orders`, `catalog/branch_products`, `analytics/revenue` |
| `/orders` | Staf | Saring status di server, cari pada halaman aktif dan lanjutkan status dalam cakupan akun | `orders`, `orders/:id/status` |
| [Dapur](../../apps/admin/src/app/kitchen/page.tsx) | Staf | Baca antrean satu cabang dan teruskan tiket hingga disajikan. Muat ulang saat koneksi kembali | `orders`, `orders/:id/status` |
| [Meja](../../apps/admin/src/app/tables/page.tsx) | Layanan | Ganti status meja dan selesaikan panggilan di cabang aktif | `tables/branch/:id`, `tables/:id/status`, `tables/branch/:id/calls`, `tables/calls/:id/resolve` |
| [Kasir](../../apps/admin/src/app/pos/page.tsx) | Kasir | Perlu OPERATIONS dan shift aktif untuk menerima uang tunai. Konfirmasi total sesuai isi terbaru | `orders/quote`, `orders`, `payments/cash` |
| `/shifts` | Kasir | Buka shift saat OPERATIONS aktif. Pencatatan dan penutupan shift yang sudah berjalan tetap tersedia | `shifts/current`, `shifts`, `shifts/open`, `shifts/:id/movements`, `shifts/:id/close` |
| `/pos/shifts` | Kasir | Alihkan ke `/shifts` | Sama dengan shift |
| `/branches` | Staf | Redaksi dapat mengubah kapasitas. Pengelola dapat mengubah harga dan ketersediaan dalam cakupan cabang | `branches`, `branches/:id`, `catalog/branch_products`, `branches/:id/products/:productId` |
| `/inventory` | Staf | Pengelola dapat menyesuaikan stok. Periksa versi lalu baca kembali hasil simpan | `catalog/branch_products`, `branches/:id/products/:productId` |
| `/products` | Katalog | Produk dan variasi lintas cabang, bukti primer dan status publikasi | `admin/products`, `admin/products/:id/evidence`, `admin/products/:id/customizations`, `products/:id/publication` |
| `/gallery` | Redaksi | Daftar editorial bersama. Perubahan menghapus centang verifikasi. Publikasi memerlukan pemeriksaan sumber dan tanggal di server | `reality/gallery`, `reality/gallery/:id` |
| `/site-content` | Redaksi | Naskah bersama, satu versi per bagian. Penyimpanan selalu privat | `reality/site-content` |
| `/analytics` | Pengelola | Perlu ANALYTICS. Ekspor hanya tersedia sesudah data cakupan baru termuat | `analytics/revenue`, `analytics/categories`, `analytics/customers` |
| `/marketing` | Pengelola | Draft cabang, uji dan pengiriman sesuai kesiapan penyedia serta persetujuan. Uji lokal hanya memakai draft | `marketing/provider-status`, `marketing/campaigns`, `marketing/campaigns/:id`, `marketing/campaigns/:id/test`, `marketing/campaigns/:id/dispatch` |
| `/users` | Pengelola | Daftar akun dalam cakupan, pencarian dan filter peran | `users` |
| `/settings` | Pengelola | Informasi build dan tautan pengelolaan. Tanpa editor rahasia | Tidak ada endpoint pengaturan |

[Konfigurasi Next](../../apps/admin/next.config.ts) mengalihkan `/community`, `/crm`, `/events/:path*`, `/loyalty` dan `/reservations` ke ringkasan secara sementara.

## Verifikasi dan batasan

- [Tes rute](../../apps/admin/src/lib/access.test.ts) memeriksa daftar per peran, pengaturan fitur, tujuan login dan rute lama shift. [Tes sesi](../../apps/admin/src/lib/api.test.ts) memeriksa refresh bersamaan, pergantian akun, penolakan pelanggan dan kegagalan pencabutan sesi.
- [Tes lingkup](../../apps/admin/src/lib/operations-api.test.ts) memeriksa penugasan cabang. [Tes browser](../../apps/web/e2e/admin-operations.e2e.ts) menggunakan akun sintetis untuk alur shift, penjualan, dapur, cabang, inventori, kampanye serta draft privat.
- Kebijakan redaksi masih bersama. API saat ini tidak memisahkan pembuat, peninjau dan penerbit dengan akun berbeda. Persetujuan pemilik dan jejak aktor per keputusan tetap diperlukan sebelum membuka publikasi nyata.
- Pengujian lokal tidak membuktikan bahwa penerima WhatsApp memberi izin, pembayaran eksternal siap, atau perangkat fisik di cabang telah diuji.

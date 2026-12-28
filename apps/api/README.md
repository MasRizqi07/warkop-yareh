# API Warkop Ya'reh

[Repositori](../../README.md) · [Panduan lokal](../../docs/DEVELOPMENT_GUIDE.md) · [Kontrak data](../../packages/database/prisma/schema.prisma)

[NestJS](src/main.ts) melayani web pelanggan dan portal staf. Konfigurasi deployment ada di [validasi lingkungan](src/config/environment.validation.ts). Jangan menyalin data pelanggan atau kredensial penyedia ke tes.

## Pemeriksaan layanan

| Permintaan | Arti |
|---|---|
| `GET /health/live` | Proses merespons dan mengirim identitas rilis |
| `GET /health` | PostgreSQL dan Redis harus merespons. Kegagalan mengembalikan 503 |
| `GET /api/v1/branches` | Data cabang dari API |
| `GET /api/v1/catalog?branchId=prapen` | Katalog yang lolos filter publikasi untuk cabang itu |

## Konsistensi transaksi

[Controller](src/modules/ordering/presentation/controllers/orders.controller.ts) memeriksa kemampuan dan hak pengguna. [Repositori pesanan](src/modules/ordering/infrastructure/repositories/prisma-ordering.repository.ts) memeriksa harga, kategori, jumlah, stok dan total pada transaksi. Pengulangan permintaan identik menggunakan kunci idempotensi yang sama.

Periksa kejadian `InventoryReconciliationRequired` dan `PaymentReconciliationRequired` sebelum mengubah stok atau menyelesaikan selisih pembayaran. Cocokkan dengan riwayat order dan bukti penyedia. Jangan menagih ulang hanya karena browser tertutup.

Tes [checkout](test/checkout.e2e-spec.ts) dan [operasi](test/operations.e2e-spec.ts) harus berjalan berurutan pada database khusus. [Server browser](test/browser-server.ts) memakai Nest, Prisma dan Redis lokal serta mengganti transport email dan pembayaran. [Dockerfile](Dockerfile) memasang runtime produksi dengan pengguna `nestjs`.

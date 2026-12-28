# Teknologi dan batas antarlayanan

[Indeks](README.md) · [Cara menjalankan](DEVELOPMENT_GUIDE.md) · [Prosedur rilis](deployment.md)

Versi yang terpasang mengikuti [pnpm-lock.yaml](../pnpm-lock.yaml). Lihat [package.json](../package.json) dan [.node-version](../.node-version) sebelum menyamakan lingkungan lokal dengan CI.

| Lapisan | Teknologi | Sumber |
|---|---|---|
| Workspace | Node 24, pnpm 9, Turborepo | [Urutan tugas dan cache](../turbo.json) |
| Situs pelanggan | Next.js 16, React 19, TanStack Query, Zustand, Tailwind CSS | [Dependensi web](../apps/web/package.json) |
| Portal staf | Next.js, React, Recharts, Socket.IO | [Dependensi admin](../apps/admin/package.json) |
| Server | NestJS, Prisma, BullMQ, Socket.IO | [Dependensi API](../apps/api/package.json) |
| Penyimpanan uji | PostgreSQL 16 dan Redis 7 | [Layanan CI](../.github/workflows/ci.yml) |
| Integrasi | Email, pembayaran, WhatsApp | [Konfigurasi API](../apps/api/src/config/environment.validation.ts) |
| Verifikasi | Vitest, Jest, Playwright, axe | [Profil browser](../playwright.config.ts) |

## Aliran permintaan

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as PostgreSQL
    B->>A: Minta katalog cabang pilihan
    A->>D: Cari produk dan bukti publikasi
    D-->>A: Data sesuai cabang
    A-->>B: Daftar atau hasil kosong
    opt Simulasi pemesanan lokal
        B->>A: Minta harga berdasarkan produk dan jumlah
        A-->>B: Total terhitung
        B->>A: Konfirmasi dengan kunci idempotensi
        A->>D: Periksa harga dan stok dalam transaksi
        D-->>A: Pesanan tersimpan atau konflik
        A-->>B: Status yang bisa ditelusuri
    end
```

[Kontrak bersama](../packages/types/index.ts) menentukan kemampuan aplikasi dan data cabang. UI memakai kontrak itu untuk menentukan tindakan yang ditampilkan. API tetap memeriksa akses, cabang dan harga. Perubahan flag frontend memerlukan build ulang. Jalankan [tes kedua profil](DEVELOPMENT_GUIDE.md) bila kontrak berubah.

## Batas simulasi

Koneksi basis data dan Redis dalam tes integrasi menggunakan layanan lokal. Server browser mengganti transport tertentu untuk menghindari pembayaran dan pengiriman nyata. Lihat [laporan QA](release/LOCAL_QA.md) untuk cakupan dan hal yang belum diverifikasi.

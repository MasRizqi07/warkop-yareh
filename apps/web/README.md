# Web pelanggan

[Repositori](../../README.md) · [Semua layar](../../docs/screenshots/README.md) · [Cara menjalankan](../../docs/DEVELOPMENT_GUIDE.md)

![Alamat, rute dan informasi Prapen](../../docs/screenshots/web/prapen-desktop.png)

[Halaman publik](src/app/%28marketing%29) memakai data lokasi dari [daftar cabang](../../packages/types/index.ts). [Pemilihan cabang](src/features/catalog/selection.ts) memeriksa ID dan slug. Saat cabang yang diminta tidak ada, menu menawarkan pemulihan. Pilihan cabang lain yang membuat isi keranjang tidak berlaku membutuhkan konfirmasi.

## Alur dan sumber data

| Pekerjaan | Implementasi | Pemeriksaan |
|---|---|---|
| Alamat, peta, tema, metadata | [Papan](src/components/BranchBoard.tsx) dan [SEO](src/lib/seo.ts) | [Situs publik](e2e/public.e2e.ts) |
| Katalog dan galeri | [Kueri cabang](src/features/catalog/catalog.hooks.ts) dan [foto](src/features/catalog/gallery.api.ts) | [Penemuan cabang](e2e/discovery.e2e.ts) |
| Kunjungan | [Foto Jetis](src/components/JetisPhotos.tsx), [berbagi lokasi](src/components/CopyAddress.tsx) dan [Instagram Prapen](src/components/PrapenInstagram.tsx) | [Izin dan tes tampilan](../../docs/REDESIGN.md) |
| Login, OTP, pendaftaran | [Formulir akun](src/features/account/access-form.tsx) dan [pemulihan sesi](src/components/auth/session-bootstrap.tsx) | [Tes akun dan pesanan](e2e/commerce.e2e.ts) |
| Keranjang dan pembayaran | [Kemampuan](src/lib/feature-flags.ts) dan [API pemesanan](src/features/orders/orders.api.ts) | [Skenario simulasi](e2e/commerce.e2e.ts) |

Tombol OAuth Google memerlukan `NEXT_PUBLIC_GOOGLE_LOGIN=true` saat build dan kredensial di API. Kedua profil Playwright menonaktifkannya. Service worker menyimpan [daftar aset anonim](public/sw.js) dan halaman fallback, tanpa salinan respons akun atau transaksi.

# Portal staf

[Repositori](../../README.md) · [Galeri staf](../../docs/screenshots/admin/README.md) · [Matriks peran dan rute](../../docs/phase-completion/ADMIN_ROUTE_MATRIX.md)

![Halaman pesanan dari simulasi lokal](../../docs/screenshots/admin/orders-desktop.png)

Portal memeriksa sesi sebelum membuka pekerjaan staf. [Aturan navigasi](src/lib/access.ts) membatasi pilihan di layar. Pemeriksaan server tetap menentukan akses ke data dan perubahan cabang.

- Saat shift belum aktif, kasir bisa membaca katalog. Pembayaran tetap terkunci.
- Saat revisi berubah, baca ulang data sebelum menyimpan. Draf yang sudah ada harus dibuka melalui tindakan edit.
- Tinjau cabang aktif dan satuan sebelum mengubah stok. Bahan mentah tidak berkurang otomatis per item penjualan.
- Saat koneksi waktu nyata pulih, pastikan isi dapur dan meja cocok dengan data API.

[Pengujian browser](../web/e2e/admin-operations.e2e.ts) memakai akun sintetis di port 3007. Ikuti [panduan Docker lokal](../../docs/DEVELOPMENT_GUIDE.md).

# Sistem desain Warkop Ya'reh

[Indeks](README.md) · [Arah visual dan token](../DESIGN.md) · [Galeri ponsel dan desktop](screenshots/README.md)

![Papan alamat beranda dalam tema terang](screenshots/web/home-desktop.png)

## Saat menambah halaman

1. Gunakan [warna dan tipografi bersama](../packages/ui/src/theme.css) serta [aturan papan cabang](../apps/web/src/app/board.css). Periksa teks, fokus dan tindakan pada kedua tema.
2. Bedakan data kosong, permintaan gagal, izin terbatas dan data yang belum terbit. Tampilkan tindakan pemulihan sesuai penyebabnya.
3. Uji navigasi keyboard dan lebar 320 px. Pastikan tombol terakhir tetap terjangkau di atas navigasi bawah. Uji nama panjang dan angka harga.
4. Untuk pekerjaan staf, cek peran dan cabang di [matriks akses](phase-completion/ADMIN_ROUTE_MATRIX.md). Cocokkan perubahan dengan [contoh portal](screenshots/admin/README.md).
5. Jalankan [pengujian browser](DEVELOPMENT_GUIDE.md) dan perbarui galeri bila tampilan berubah.

[Catatan desain awal](../Design/obsidian_artisan_roast/DESIGN.md) disimpan untuk riwayat. Keputusan visual saat ini ada di [DESIGN.md](../DESIGN.md).

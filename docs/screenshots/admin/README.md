# Portal staf Warkop Ya’reh

[README proyek](../../../README.md) · [Rencana implementasi](../../../IMPLEMENTATION_PLAN.md)

Gambar berasal dari Chromium lokal dengan profil `fixture`. Akun Browser Admin, cabang Browser Test Cafe, produk, jumlah stok dan penjualan merupakan data uji. Fitur kasir dan laporan aktif khusus untuk pengujian ini. Nilai yang terlihat tidak menggambarkan transaksi atau penjualan cabang asli.

Klik pratinjau untuk membuka gambar ukuran penuh. Tampilan desktop memakai lebar 1280 piksel dan ponsel 390 piksel. Keduanya menampilkan halaman yang sama sebelum rangkaian perubahan data oleh tes kasir.

## Layanan

| Halaman | Desktop | Ponsel |
| --- | --- | --- |
| **Ringkasan**<br>`/`<br>Pesanan terbaru, stok rendah, pendapatan selesai | <a href="./overview-desktop.png"><img src="./overview-desktop.png" width="460" alt="Ringkasan di desktop"></a> | <a href="./overview-mobile.png"><img src="./overview-mobile.png" width="136" alt="Ringkasan di ponsel"></a> |
| **Pesanan**<br>`/orders`<br>Daftar pesanan dan status layanan | <a href="./orders-desktop.png"><img src="./orders-desktop.png" width="460" alt="Pesanan di desktop"></a> | <a href="./orders-mobile.png"><img src="./orders-mobile.png" width="136" alt="Pesanan di ponsel"></a> |
| **Dapur**<br>`/kitchen`<br>Antrean per tahap dan status koneksi | <a href="./kitchen-desktop.png"><img src="./kitchen-desktop.png" width="460" alt="Dapur di desktop"></a> | <a href="./kitchen-mobile.png"><img src="./kitchen-mobile.png" width="136" alt="Dapur di ponsel"></a> |
| **Meja**<br>`/tables`<br>Status meja dan panggilan pelayan | <a href="./tables-desktop.png"><img src="./tables-desktop.png" width="460" alt="Meja di desktop"></a> | <a href="./tables-mobile.png"><img src="./tables-mobile.png" width="136" alt="Meja di ponsel"></a> |
| **Kasir**<br>`/pos`<br>Pemilihan produk dan pembayaran simulasi | <a href="./pos-desktop.png"><img src="./pos-desktop.png" width="460" alt="Kasir di desktop"></a> | <a href="./pos-mobile.png"><img src="./pos-mobile.png" width="136" alt="Kasir di ponsel"></a> |
| **Shift kasir**<br>`/shifts`<br>Saldo dan pergerakan kas per shift | <a href="./shifts-desktop.png"><img src="./shifts-desktop.png" width="460" alt="Shift kasir di desktop"></a> | <a href="./shifts-mobile.png"><img src="./shifts-mobile.png" width="136" alt="Shift kasir di ponsel"></a> |

## Cabang dan publikasi

| Halaman | Desktop | Ponsel |
| --- | --- | --- |
| **Data cabang**<br>`/branches`<br>Kapasitas dan harga tiap cabang | <a href="./branches-desktop.png"><img src="./branches-desktop.png" width="460" alt="Data cabang di desktop"></a> | <a href="./branches-mobile.png"><img src="./branches-mobile.png" width="136" alt="Data cabang di ponsel"></a> |
| **Persediaan**<br>`/inventory`<br>Sisa stok, kapasitas dan ambang pengisian | <a href="./inventory-desktop.png"><img src="./inventory-desktop.png" width="460" alt="Persediaan di desktop"></a> | <a href="./inventory-mobile.png"><img src="./inventory-mobile.png" width="136" alt="Persediaan di ponsel"></a> |
| **Menu**<br>`/products`<br>Produk dan status publikasi | <a href="./products-desktop.png"><img src="./products-desktop.png" width="460" alt="Menu di desktop"></a> | <a href="./products-mobile.png"><img src="./products-mobile.png" width="136" alt="Menu di ponsel"></a> |
| **Foto**<br>`/gallery`<br>Dokumentasi dan sumber foto | <a href="./gallery-desktop.png"><img src="./gallery-desktop.png" width="460" alt="Foto di desktop"></a> | <a href="./gallery-mobile.png"><img src="./gallery-mobile.png" width="136" alt="Foto di ponsel"></a> |
| **Naskah situs**<br>`/site-content`<br>Draf privat untuk ditinjau | <a href="./site-content-desktop.png"><img src="./site-content-desktop.png" width="460" alt="Naskah situs di desktop"></a> | <a href="./site-content-mobile.png"><img src="./site-content-mobile.png" width="136" alt="Naskah situs di ponsel"></a> |

## Pengelolaan

| Halaman | Desktop | Ponsel |
| --- | --- | --- |
| **Penjualan**<br>`/analytics`<br>Pendapatan dan kinerja kategori | <a href="./analytics-desktop.png"><img src="./analytics-desktop.png" width="460" alt="Penjualan di desktop"></a> | <a href="./analytics-mobile.png"><img src="./analytics-mobile.png" width="136" alt="Penjualan di ponsel"></a> |
| **Kampanye**<br>`/marketing`<br>Draf pesan serta riwayat kampanye | <a href="./marketing-desktop.png"><img src="./marketing-desktop.png" width="460" alt="Kampanye di desktop"></a> | <a href="./marketing-mobile.png"><img src="./marketing-mobile.png" width="136" alt="Kampanye di ponsel"></a> |
| **Pengguna**<br>`/users`<br>Pencarian akun dan filter peran | <a href="./users-desktop.png"><img src="./users-desktop.png" width="460" alt="Pengguna di desktop"></a> | <a href="./users-mobile.png"><img src="./users-mobile.png" width="136" alt="Pengguna di ponsel"></a> |
| **Pengaturan**<br>`/settings`<br>Konfigurasi operasional dan layanan | <a href="./settings-desktop.png"><img src="./settings-desktop.png" width="460" alt="Pengaturan di desktop"></a> | <a href="./settings-mobile.png"><img src="./settings-mobile.png" width="136" alt="Pengaturan di ponsel"></a> |
| **Masuk staf**<br>`/login`<br>Formulir sebelum pengisian akun | <a href="./login-desktop.png"><img src="./login-desktop.png" width="460" alt="Masuk staf di desktop"></a> | <a href="./login-mobile.png"><img src="./login-mobile.png" width="136" alt="Masuk staf di ponsel"></a> |

## Memperbarui gambar

Gunakan PostgreSQL lokal khusus `warkop_audit` dengan migrasi terbaru dan Redis lokal terpisah. Siapkan `DATABASE_URL` serta `REDIS_URL` pada shell. Gunakan basis data kosong untuk menjaga agar gambar hanya berisi contoh sintetis.

```powershell
node scripts/profile.mjs fixture build
$env:CAPTURE_DOCS = '1'
try {
  node scripts/profile.mjs fixture test chromium
} finally {
  Remove-Item Env:CAPTURE_DOCS
  node scripts/profile.mjs public build
}
```

[Pengujian portal](../../../apps/web/e2e/admin-operations.e2e.ts) mengambil gambar login sebelum mengetik kredensial. Skrip memeriksa teks untuk pola token dan alamat surel di luar domain contoh. Tinjau kembali gambar sebelum memasukkannya ke Git. Rute lama `/pos/shifts` mengarah ke `/shifts` dan menggunakan gambar yang sama.

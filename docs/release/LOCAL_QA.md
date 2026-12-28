# Hasil pengujian lokal Warkop Ya'reh

Untuk perubahan tampilan pengunjung setelah laporan ini, lihat [pengujian desain 29 Desember 2026](../REDESIGN.md).

[README](../../README.md) · [Rencana F0 sampai F7](../../IMPLEMENTATION_PLAN.md) · [Ulangi pengujian](../DEVELOPMENT_GUIDE.md) · [Galeri](../screenshots/README.md)

**28 Desember 2026 · Windows · pengujian lokal**

Pengujian lanjutan memakai cabang `antigravity/phase3-evidence` dengan perubahan lokal di atas `4034059`. Referensi lokal `origin/main` tertinggal 11 commit saat pemeriksaan awal. Hasil berikut berlaku untuk isi ruang kerja yang diuji. CI untuk kandidat rilis, staging dan production memerlukan bukti terpisah.

> [!IMPORTANT]
> **Transaksi publik tetap mati.** Status pembayaran, pendapatan, data staf dan isi keranjang pada simulasi lokal tidak mewakili cabang asli. Pengujian tidak mengirim pesan atau tagihan kepada pelanggan.

## Ringkasan per fase

| Fase | Implementasi dan pemeriksaan | Batas dan pekerjaan lanjutan |
|---|---|---|
| F0 | Profil publik dan simulasi terpisah. Node 24.20.0, pnpm 9.0.0, Prisma 5.22.0, PostgreSQL 16, Redis 7. Dua database sementara memakai port host berbeda. | Ukur juga pada runner CI bersih dan versi rilis yang terkunci. |
| F1 | Kontrak fitur bersama, pemilihan cabang, noindex, cache aset anonim dan pemeriksaan izin server. | Konfirmasi ulang nama, jam, alamat dan tujuan peta dengan pemilik. |
| F2 | Papan cabang, ilustrasi orisinal, emblem lama, navigasi ponsel, tema dan salin alamat. | Uji sentuhan, keyboard dan pembaca layar pada perangkat fisik. |
| F3 | Cabang eksplisit, menu kosong, produk simulasi terbit, galeri privat, sitemap dan URL kanonis. | Foto pelanggan dan transkripsi menu tetap ditahan. Dibutuhkan bukti per item serta audit keputusan editorial. |
| F4 | Login, OTP, sesi, akses portal, peran dan perubahan yang tetap ada setelah muat ulang. | Kebijakan retensi, persetujuan komunikasi dan penyedia identitas eksternal memerlukan verifikasi di lingkungan yang disetujui. |
| F5 | Harga dari server, kunci idempotensi, penguncian stok, pembatalan, poin dan status pembayaran. | Pilot pesanan dan rekonsiliasi dengan penyedia nyata belum diaktifkan. |
| F6 | Uji kasir, shift, meja, dapur, stok, laporan dan draf kampanye. | Verifikasi perangkat cabang, pemulihan antrean setelah insiden dan angka pembukuan pemilik sebelum pilot. |
| F7 | Image API, identitas layanan, pemulihan database simulasi, pengujian kedua profil dan galeri GitHub. | Promosi lingkungan dan verifikasi domain memerlukan persetujuan terpisah. |

## Pengujian yang dapat diulang

Pengatur [profil](../../scripts/profile.mjs) menonaktifkan keenam flag pada build publik. Server simulasi menggunakan [transport lokal](../../apps/api/test/browser-server.ts). Tes browser menyalakan server sendiri. Jalankan [urutan perintah](../DEVELOPMENT_GUIDE.md) dengan target database khusus.

| Pemeriksaan | Hasil |
|---|---|
| Instalasi | `pnpm install --frozen-lockfile --offline` berhasil dengan penyimpanan dependensi lokal yang sudah terisi. Prisma Client dibuat kembali. |
| Audit ruang lingkup | 235 jalur lama dalam 8 area diverifikasi. Perbandingan referensi Git lokal `origin/main..4034059` tidak memuat merge baru. |
| Bisnis dan isolasi | 28/28 pemeriksaan `audit:reality` dan 10/10 kontrak produksi lulus. |
| Dependensi | `pnpm audit --prod` melaporkan 0 temuan pada lockfile yang diperbarui. Pemeriksaan ini tidak menilai seluruh dependensi pengembangan atau layanan pihak ketiga. |
| Analisis statis | 4/4 tugas typecheck, 3/3 tugas lint dengan `--max-warnings=0`. |
| [API](../../apps/api/README.md) | 235/235 unit di 32 suite Jest satu proses. 4/4 tes aplikasi Nest. |
| Persistensi | 10/10 [checkout](../../apps/api/test/checkout.e2e-spec.ts) dan 3/3 [operasi](../../apps/api/test/operations.e2e-spec.ts) lulus, termasuk perebutan stok terakhir, permintaan ganda, harga berubah, poin, isolasi dan penutupan shift serentak. |
| [Web](../../apps/web/README.md) dan [admin](../../apps/admin/README.md) | Pada masing-masing profil, 116/116 tes web dan 19/19 tes staf lulus. Hitungan mencakup pengujian yang sama dengan flag berbeda. |
| Build | 5/5 tugas build berhasil tanpa cache pada setiap profil. Profil publik dibangun terakhir. |
| Browser simulasi | 22/22 WebKit dan 22/22 Chromium. Satu pekerja, tanpa percobaan ulang otomatis. |
| Browser publik | 27/27 WebKit dan 27/27 Chromium, termasuk pemeriksaan axe, navigasi, tema, cache dan akses URL saat fitur mati. |
| Browser dengan API Docker | 2/2 Chromium dan WebKit. Server NestJS terhubung ke PostgreSQL dan Redis. Seed mengisi dua cabang tanpa produk atau akun staf. Kedua browser membaca katalog Prapen lalu Jetis Kulon dan galeri kosong melalui API lokal tanpa intersepsi. |
| Galeri | 25 gambar informasi dan akses akun, 14 gambar pelanggan simulasi dan 32 gambar staf. Pemeriksa CI memeriksa jalur, kapitalisasi, teks alternatif gambar lokal, indeks dan pasangan ukuran. Keempat kesalahan yang sengaja dibuat pada salinan sementara terdeteksi. |

### Perilaku yang diperiksa di browser

| Jalur | Tindakan dan hasil yang diperiksa |
|---|---|
| [Situs publik](../../apps/web/e2e/public.e2e.ts) | Judul, satu H1 untuk rute informasi, URL kanonis, sitemap, manifest, tema tersimpan, fokus dan lebar layar. Periksa tujuan Maps lewat Plus Code tanpa membuka aplikasi eksternal. |
| Cabang | Navigasi bawah, pilih Prapen, salin alamat atau tampilkan cara salin manual, lihat menu, pindah ke Jetis Kulon, kembali ke alamat. Uji juga API yang kehilangan Prapen dan respons cabang lama yang terlambat. |
| Profil publik | Akses langsung melalui URL keranjang, checkout, QR dan meja. Periksa tidak ada tindakan pembayaran, produk simulasi atau penulisan pesanan. |
| PWA | Sediakan cache versi lama dan cache aplikasi lain. Periksa daftar aset sesudah aktivasi. Chromium menguji kehilangan koneksi saat membuka akun dan kembali ke beranda setelah koneksi pulih. |
| [Penemuan cabang](../../apps/web/e2e/discovery.e2e.ts) | Verifikasi dua alamat, telepon Prapen, ketiadaan telepon Jetis Kulon, daftar kosong, menu sintetis, pencarian, hapus pencarian dan pengalihan lama. |
| [Akun dan transaksi simulasi](../../apps/web/e2e/commerce.e2e.ts) | Daftar, kata sandi salah, login, rotasi sesi, logout, OTP salah dan pemakaian ulang. Periksa harga tamu, hitung ulang, pemulihan setelah 503, pembagian tagihan, makan di tempat, bawa pulang, pembuatan pesanan dan pengalihan pembayaran uji. |
| [Portal staf](../../apps/web/e2e/admin-operations.e2e.ts) | Login, pemeriksaan rute, tema, cari pengguna, tolak akun pelanggan, logout. Buka shift, catat pergerakan kas, jalankan kasir, tutup shift dan cocokkan selisih serta laporan dengan API. Baca ulang perubahan cabang, stok dan draf setelah memuat ulang halaman. |

### Bukti infrastruktur

- Docker menjalankan API sebagai pengguna `nestjs`. Pemeriksa lokal menerima `/health/live` dan `/health` dengan identitas yang disuntikkan dari HEAD. Nilai ini hanya menguji jalur pemeriksaan identitas.
- PostgreSQL menjalankan 22 migrasi. Latihan pemulihan memakai `pg_dump -Fc` dan `pg_restore --exit-on-error` ke database baru. Jumlah migrasi, pesanan, baris item dan shift masing-masing 22, 12, 12 dan 1 di kedua sisi. Ini pemeriksaan jumlah pada satu snapshot sintetis. Waktu pemulihan data produksi belum diukur.
- Pekerjaan BullMQ pada antrean sementara gagal pada percobaan pertama sesuai rancangan. Worker memproses ulang satu kali lewat Redis dan mengembalikan ID sintetis yang sama. Tidak ada transport pemasaran pada pengujian ini.
- Pada `turbo run build --dry=json`, perubahan `NEXT_PUBLIC_OPERATIONS` dari false ke true lalu false mengubah kunci web dan admin lalu mengembalikan kunci awal. Profil browser membangun ulang dengan `--force`. Penggunaan ulang artefak cache pada runner CI masih perlu diperiksa.

### Kegagalan awal dan tindakan koreksi

| Temuan | Tindakan |
|---|---|
| Runtime image perlu memuat tipe workspace dan artefak Prisma | Kompilasi paket bersama di tahap installer dan periksa runtime sebagai pengguna non-root. Unduhan Prisma sempat terputus dengan ECONNRESET. Build berikutnya berhasil. |
| Koneksi lintas origin dan navigasi WebKit | Cocokkan CSP dengan origin HTTP serta WebSocket, periksa skenario muat ulang dan tunggu respons yang diperlukan. |
| Axe beberapa rute dalam satu batas waktu | Pisah skenario per rute agar kesalahan menunjuk halaman yang tepat. |
| Chromium melewati 60 detik pada skenario shift saat mesin sibuk | Pengulangan tanpa proses build Docker bersamaan lulus dalam 10,2 detik. Pemeriksaan nominal akhir dan pembacaan API tetap sama. |
| Tab dan Alt+Tab pada WebKit Windows melewati tautan | Chromium menguji urutan Tab pertama. WebKit memfokuskan tautan secara eksplisit lalu memeriksa posisi dan aktivasi Enter. Urutan Tab di Safari fisik belum teruji. |
| Lint menemukan 3 masalah format di server tes | Pisahkan properti cabang per baris dan jalankan kembali lint dengan batas nol peringatan. |
| Audit produksi awal memuat 35 temuan, termasuk 3 kritis | Perbarui Next.js, BullMQ dan dependensi HTTP. Batasi override pnpm pada rentang versi yang terdampak. Periksa lagi lockfile dan jalankan tes setelah perubahan. |

### Sampel browser lokal

Pada putaran akhir Chromium, konteks baru memuat setiap rute dalam tema terang. Pengukuran memakai Resource Timing setelah pemuatan dan pemeriksaan judul. Kolom JS menjumlahkan `encodedBodySize` untuk URL dengan jalur berakhiran `.js`. Respons API pada pengukuran ini berasal dari skenario publik terkendali. Jumlah resource dapat berubah karena prefetch. Sampel ini tidak mengukur latensi jaringan pengunjung.

| Rute | Resource | Berkas JS | JS dalam byte |
|---|---:|---:|---:|
| Beranda | 39 | 15 | 258.792 |
| Daftar cabang, menu, kontak, tentang | 38 per rute | 15 | 258.792 |
| Jetis Kulon, Prapen | 34 per rute | 15 | 258.792 |
| Galeri | 34 | 14 | 258.252 |
| Masuk | 36 | 15 | 260.002 |
| Daftar dan kode email | 34 per rute | 15 | 260.002 |

### Biaya komputasi dan konsekuensi

Untuk n baris pesanan dan k produk unik, pengelompokan jumlah dan pengurutan kunci stok membutuhkan O(n + k log k) waktu serta O(k) memori tambahan. Penguncian berurutan menjaga konsistensi saat unit terakhir dipesan bersamaan. Permintaan yang menyentuh stok sama dapat menunggu lebih lama. Pengurangan otomatis hanya berlaku pada satuan yang bisa dihitung per item. Bahan dalam kilogram memerlukan aturan resep tersendiri.

Pencarian menu memindai nama produk pada cabang aktif. Untuk panjang kueri tetap, waktunya O(L) terhadap total karakter nama dan hasilnya dapat menyimpan O(n) referensi produk. Ukur kembali bila ukuran katalog bertambah.

## Pemeriksaan desain dan interaksi

Mode DURING. Pengaturan publik untuk energi, ritme dan gerak adalah 2 / 3 / 1. Portal staf memakai 1 / 1 / 1. [Keputusan dan token](../../DESIGN.md) menjelaskan alasannya. [Galeri](../screenshots/README.md) memperlihatkan apa yang tampil di browser.

| Prinsip | Penerapan dan bukti |
|---|---|
| C-1 | Nama cabang, alamat dan rute mendapat prioritas. Lihat [papan utama](../screenshots/web/home-desktop.png). |
| C-2 | Tes menggunakan tombol sungguhan lalu memeriksa URL, permintaan atau hasil baca ulang. Cakupan per alur tercantum di atas. |
| C-3 | Dua alamat dibandingkan dalam baris. Pada ponsel, rute berada dekat alamat terkait. |
| C-4 | Ada pengujian layar sempit, status kosong, cabang hilang, koneksi putus dan harga yang perlu diminta ulang. |
| C-5 | Pisahkan gambar profil publik dari transaksi sintetis. Hasil lokal punya batas yang disebutkan per fase. |

| Aturan | Hasil tinjauan |
|---|---|
| R-01 | Warna solid membedakan papan dan latar baca. |
| R-02 | Teks menyebut tindakan, cabang dan alasan saat informasi belum tersedia. |
| R-03 | Tes publik mengecek lebar 320, 375, 390, 600, 768, 1024, 1280 dan 1440 px. |
| R-04 | Ikon lokasi, tema dan akun mempunyai konteks teks atau nama aksesibel. |
| R-05 | Alur beranda menuju pilihan cabang, lalu peta atau menu. |
| R-06 | Fraunces untuk papan, Karla untuk alamat dan Plus Jakarta Sans untuk judul fungsional. |
| R-07 | Bidang kopi menjaga kontras ilustrasi dan teks krem. |
| R-08 | Tindakan rute dapat dikenali dari label tanpa bergantung pada panah. |
| R-09 | Informasi jam buka melekat pada lokasi. Tidak ada lencana peringkat rekaan. |
| R-10 | Papan memakai bidang padat, tanpa efek kaca. |
| R-11 | Bentuk membedakan bingkai papan dari kontrol tema. |
| R-12 | Garis dan jarak memisahkan alamat tanpa memerlukan bayangan. |
| R-13 | Fokus memakai warna tindakan. Efek neon ditiadakan dari papan. |
| R-14 | Daftar cabang memperlihatkan perbedaan alamat langsung. |
| R-15 | Pengunjung dapat memilih cabang dan membuka rute tanpa memulai transaksi. |
| R-16 | Tombol menyebut tujuan seperti “Pilih cabang” dan “Salin alamat”. |
| R-17 | Fakta cabang memiliki sumber. Angka di portal staf diberi keterangan simulasi di galeri. |
| R-18 | Beranda tidak mengutip testimoni buatan. |
| R-19 | Papan statis. Tes publik menggunakan preferensi pengurangan gerak. |
| R-20 | Emblem awal dan ilustrasi cangkir membentuk identitas warkop. |
| R-21 | [Tema malam](../screenshots/web/home-dark-mobile.png) memakai teks krem dan aksen amber. |
| R-22 | Ilustrasi garis orisinal menandai warung kopi tanpa menyiratkan foto cabang. |
| R-23 | Pengguna mengizinkan pembuatan cangkir dan tatakan serta mempertahankan emblem. |
| R-24 | Tes navigasi mencakup tautan utama, navigasi bawah dan pengalihan lama. |
| R-25 | Hasil pengukuran pasangan warna ada di bawah. Pemeriksaan axe melengkapi pemeriksaan token. |
| R-26 | Alur mencakup salin alamat, ganti tema, pilih cabang, formulir masuk, keranjang dan tindakan staf. |
| R-27 | Harga lama disembunyikan saat memuat. Kegagalan menawarkan percobaan ulang. Ulasan menunggu pesanan selesai. |
| R-28 | Tidak ada FAQ baru. Informasi praktis ada di detail cabang dan kontak. |
| R-29 | Palet kopi, krem dan amber mengikuti pilihan pemilik. |
| R-30 | Komposisi berangkat dari papan menu Surabaya dan dua alamat terverifikasi. |
| R-31 | [DESIGN.md](../../DESIGN.md) menyimpan alasan pilihan warna, tipografi, gerak dan ruang. |
| R-32 | Tes memeriksa fokus tautan lompat, aktivasi Enter, tautan rute dan validasi isian. Uji pembaca layar manual masih terbuka. |
| R-33 | Sumber komponen dan CSS diedit langsung. Playwright menghasilkan gambar dari browser. |
| R-34 | Dua tema diuji pada sebelas halaman publik dan akses akun. Tes staf mengecek pergantian tema. |
| R-35 | Lihat matriks browser dan riwayat perbaikan. Belum ada verifikasi manual setiap kontrol pada seluruh kombinasi peran dan perangkat. |
| R-36 | Tidak ada klaim persetujuan produksi, omzet nyata atau hasil penyedia dari data simulasi. |
| R-37 | Pilihan papan menu Surabaya menggantikan arahan lama untuk efek dekoratif. |
| R-38 | Menu kosong dan galeri kosong menyatakan kondisi publikasi. |
| R-39 | Pemeriksaan mencakup judul utama, nama kontrol dan penggunaan keyboard. Sertifikasi aksesibilitas penuh memerlukan pemeriksaan manual lanjutan. |
| R-40 | Cache worker terbatas pada enam aset anonim. Ukuran skrip lokal dicatat terpisah dari kinerja lapangan. |

### Pengukuran warna

Rasio dihitung dari nilai sRGB token CSS dengan pemeriksa kontras. Nilai berikut berlaku untuk pasangan solid ini saja.

| Pasangan | Terang | Gelap |
|---|---:|---:|
| Teks utama pada kertas | 14,34 ∶ 1 | 15,68 ∶ 1 |
| Teks sekunder pada kertas | 7,15 ∶ 1 | 10,87 ∶ 1 |
| Tindakan pada kertas | 6,95 ∶ 1 | 10,49 ∶ 1 |
| Krem pada papan kopi | 14,34 ∶ 1 | 14,34 ∶ 1 |
| Amber pada papan kopi | 9,05 ∶ 1 | 9,05 ∶ 1 |

## Batas rilis

- **CI** memerlukan hasil akhir pada SHA calon rilis. Periksa seluruh pekerjaan wajib dan artefaknya.
- **Staging** membutuhkan URL tiap layanan, data yang terpisah, uji peran, pengujian penyedia sandbox, pemulihan, beban sasaran dan persetujuan pemilik.
- **Production** tetap NO-GO. Belum ada persetujuan rilis untuk SHA, izin foto, harga terbit, pilot transaksi, atau verifikasi domain dan penyedia.
- **Lapangan** mencakup pembaca layar, perangkat fisik, kamera QR, OAuth, panggilan telepon, rute Maps aktual dan pengiriman eksternal. Pengujian lokal hanya memeriksa perilaku situs dan tautannya.

[Daftar pemilik](../phase-completion/OWNER_DATA_CHECKLIST.md) · [Prosedur rilis](../deployment.md) · [Catatan pemeliharaan](session_analysis_report.md)

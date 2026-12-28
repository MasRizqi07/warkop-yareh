# Rencana implementasi Warkop Ya'reh

[Pembaruan 29 Desember 2026 untuk situs pengunjung, izin foto dan hasil pengujian](docs/REDESIGN.md)

**23 Desember 2026 · Pelaksanaan lokal F0 sampai F7 disetujui · Pembaruan 28 Desember 2026**

[Bukti pengujian dan batas rilis](docs/release/LOCAL_QA.md) · [Galeri antarmuka](docs/screenshots/README.md) · [Indeks dokumen](docs/README.md)

Pengunjung yang membuka situs dari ponsel harus bisa memilih Jetis Kulon atau Prapen, memeriksa informasi cabang, lalu membuka rute yang sesuai. Kalau daftar harga belum tersedia, situs tetap berguna. Staf perlu bisa memperbarui informasi tanpa menerbitkan draf atau mengubah pesanan yang sudah tercatat.

**Rekomendasi awal** adalah merilis perbaikan informasi cabang secara mandiri. Publikasi menu menyusul per cabang saat bukti tersedia. Pemesanan, pembayaran, dan operasional punya keputusan peluncuran terpisah. Status untuk sertifikasi produksi saat ini **NO-GO** karena bukti kandidat rilis belum lengkap.

| Keputusan | Cakupan |
|---|---|
| Pilihan pemilik untuk sesi ini | Antislop DURING. Pertahankan kopi, krem, dan amber. Gunakan gaya papan menu warkop Surabaya dan pangkas efek dekoratif. Arah ini menggantikan neon, lapisan kaca, parallax, dan hover magnetik di [DESIGN.md](DESIGN.md) untuk rencana ini. |
| Usulan tim teknik | Pertahankan monorepo, API modular dan rute yang masih digunakan. Perbaiki alur per bagian agar setiap perubahan dapat diuji dan dibatalkan sendiri. |
| Belum diputuskan | Data terkini tiap cabang, hak foto, harga, layanan yang boleh diaktifkan, lingkungan rilis, anggaran dan jadwal. Lihat [daftar bukti pemilik](docs/phase-completion/OWNER_DATA_CHECKLIST.md). |
| Batas pelaksanaan | Perubahan aplikasi, skema dan pengujian pada mesin lokal. Gunakan data cabang yang sudah terverifikasi. Transaksi publik, pengiriman eksternal dan promosi rilis tetap ditutup. |

### Peta pelaksanaan

| Fase | PR usulan | Hasil yang ditinjau | Skenario utama |
|---|---|---|---|
| F0 | 01–02 | Dua profil build dan bukti kondisi awal | T04, T10 |
| F1 | 03–06 | Data cabang, PWA, isolasi akun dan kendali fitur | T01, T02, T04, T05 |
| F2 | 07–08 | Papan cabang di ponsel dan desktop | T01, T02 dan pemeriksaan desain |
| F3 | 09–12 | Menu, galeri dan indeks pencarian | T02, T03, T10 |
| F4 | 13–16 | Sesi dan alur kerja staf | T03, T04, T05 |
| F5 | 17–20 | Keranjang sampai rekonsiliasi pembayaran | T04, T06, T07 |
| F6 | 21–24 | Meja, kasir, dapur, laporan dan komunikasi | T08, T09 |
| F7 | 25–27 | Kandidat yang dapat ditelusuri dan dipulihkan | T10 dan semua skenario dalam cakupan |

Bagian 1–2 memuat bukti dan batas bisnis. Bagian 3–4 menjelaskan rancangan dan tugas tiap PR. Bagian 5–7 memuat rute, pengujian dan keputusan rilis. Bagian 8 merangkum keputusan pemilik.

## 1. Kondisi awal dan kekuatan bukti

Checkout `antigravity/phase3-evidence`, HEAD `e6bede89fa451f43556ea4070e816be02c025016`. Worktree bersih saat mulai. Ref lokal `origin/main` di `6aabb9e`, hasil `git rev-list --left-right --count origin/main...HEAD` adalah `0 10`. Belum ada fetch atau verifikasi remote. Periksa ulang sebelum memilih basis PR.

Inventaris Git mencakup 26 berkas halaman web, 17 berkas halaman admin, dan 15 controller API. Sebagian halaman mengalihkan URL lama. [Daftar indeks publik](apps/web/src/lib/seo.ts) berisi delapan URL. Web dan admin menggunakan Next.js 16.3.6. API memakai NestJS, Prisma 5.22, PostgreSQL dan Redis. Tiga paket bersama yang mempunyai manifest terlacak adalah `types`, `ui` dan `database`.

### Hasil lokal pada checkout di atas

Terminal awal memakai Node 26.12.1. Semua perintah pnpm berikut memakai awalan `fnm exec --using=24.20.0` sesuai [.node-version](.node-version), dengan pnpm 9.0.0. Dependensi sudah tersedia di mesin.

| Pemeriksaan | Hasil teramati | Batas bukti |
|---|---|---|
| `pnpm audit:scope` dengan base dan head di atas | Lulus, pengungkapan historis 235 path di 8 area, 0 merge baru | Tidak menilai mutu 10 commit |
| `pnpm audit:reality` dan `pnpm test:contracts` | 27/27 dan 4/4 lulus | Memeriksa aturan yang dikodekan, belum mencakup semua teks publik |
| `pnpm --filter @warkop-yareh/web run test` | 47/47, 13 berkas | Vitest |
| `pnpm --filter @warkop-yareh/admin run test` | 4/4, 1 berkas | Belum mewakili seluruh alur staf |
| `pnpm --filter @warkop-yareh/api run test --runInBand` | Awalnya 25 dari 32 suite gagal dimuat. Setelah `pnpm --filter @warkop-yareh/database run db:generate`, 32/32 suite dan 213/213 tes lulus | Prisma Client dibuat di node_modules. Tidak menjalankan migrasi atau tes persistensi |
| `pnpm exec turbo run typecheck --force --concurrency=2` | 4/4 tugas lulus tanpa cache | Sesuai skrip yang tersedia |
| `pnpm exec turbo run lint --force --concurrency=2 -- --max-warnings=0` | 3/3 tugas lulus tanpa cache | Web, admin, API |

Sesi ini belum menguji instalasi bersih, build, migrasi, RLS, Redis, API E2E, browser, container, beban, penyedia eksternal, CI pada SHA kandidat, staging dan production. Semua penilaian antarmuka di bawah berdasarkan kode dan kalkulasi warna. Belum ada hasil klik, pengukuran layar atau metrik pengguna.

### Temuan yang menentukan urutan kerja

P0 menghalangi rilis bagian terdampak. P1 harus selesai sebelum perluasan bagian itu. P2 menunggu bukti kebutuhan. Keyakinan tinggi berasal dari sumber langsung. Sedang menandai dampak yang perlu direproduksi.

| ID | Bukti dan diagnosis | Dampak serta cara menutup |
|---|---|---|
| B01 · P0 · tinggi | [README](README.md) menampilkan klaim production ready dan WCAG. [Keputusan rilis](docs/release-recovery/RELEASE_DECISION.md) masih meminta bukti. [CD](.github/workflows/cd.yml) bagian post-deploy memakai URL web sama untuk staging dan production, mengecualikan admin saja, serta hanya menguji status HTTP. | Respons 200 belum mengidentifikasi versi. F0 dan F7 harus memeriksa URL keluaran deployment, SHA dan konten tiap layanan. |
| B02 · P0 · tinggi | [Manifest instalasi](apps/web/src/app/manifest.ts) masih menyebut coworking. [Marketing admin](apps/admin/src/app/(dashboard)/marketing/page.tsx) masih menyediakan segmen coworking. [Audit bisnis](scripts/business-integrity-audit.mjs) tetap hijau. | Teks lama dapat muncul di luar beranda. Perluas kontrak ke manifest hasil build, offline, metadata, segmen dan konten admin di F1. |
| B03 · P0 · sedang | [Service worker](apps/web/public/sw.js) memakai cache-first untuk GET non-navigasi dan menyimpan respons 200 berdasarkan awalan origin. Aktivasi menghapus semua cache lain. [Providers](apps/web/src/app/providers.tsx) membersihkan QueryClient saat akun berganti. | Cache browser berada di lapisan berbeda. Uji isolasi akun dan kesegaran data di F1. Belum ada bukti kebocoran aktual. |
| B04 · P0 · sedang | [CI](.github/workflows/ci.yml) mengaktifkan katalog uji dan beberapa flag web. [Turbo](turbo.json) tidak mencantumkan semua flag publik itu dalam build.env. [Playwright](playwright.config.ts) memakai Chromium dengan server API uji. | Tambahkan dua build terisolasi di F0. Uji hasil bundel saat flag berubah agar profil uji tidak menutupi perilaku default. |
| B05 · P0 · sedang | [Header](apps/web/src/components/layout/UniversalHeader.tsx) memakai daftar kanonis di luar tes. [Menu](apps/web/src/app/(marketing)/menu/page.tsx) menggabungkan pilihan statis dengan [hook katalog](apps/web/src/features/catalog/catalog.hooks.ts) yang bisa memilih cabang utama atau pertama. | Jika respons tidak memuat cabang pilihan, pengunjung berisiko melihat cabang lain. F1 dan F3 menguji pilihan eksplisit, tautan langsung, API lambat dan cabang hilang. |
| B06 · P1 · tinggi | [Beranda](apps/web/src/app/(marketing)/page.tsx) mengulang jam pada kapsul, slogan, paragraf dan kartu sebelum cabang. [Dock](apps/web/src/components/navigation/PwaBottomDock.tsx) memakai label 9–10 px dan dapat menambah kontrol staf. [CSS](apps/web/src/app/globals.css) memakai amber untuk fokus. | F2 memprioritaskan rute, menguji lebar sempit dan memisahkan warna fokus per tema. Belum menyimpulkan ada overflow. |
| B07 · P1 · tinggi | [Matriks admin](docs/phase-completion/ADMIN_ROUTE_MATRIX.md) menulis SUPER_ADMIN dan endpoint galeri serta shift yang berbeda dari [role aktual](packages/types/index.ts), [RealityController](apps/api/src/modules/reality/reality.controller.ts) dan [ShiftController](apps/api/src/modules/operations/presentation/controllers/shift.controller.ts). | F4 mengikat dokumentasi ke kontrak yang diuji. Contoh aktual adalah `SUPERADMIN`, `/api/v1/reality/gallery` dan `/api/v1/shifts/:id/close`. |
| B08 · P0 untuk transaksi · sedang | [Enam flag](packages/types/index.ts) default mati. [Drawer](apps/web/src/components/cart/CartDrawer.tsx) memeriksa PUBLIC_ORDERING. [Checkout](apps/web/src/features/orders/checkout-page.tsx) menyiapkan QRIS dan memerlukan meja untuk dine-in. [Snap](apps/api/src/infrastructure/payment/payment.controller.ts) punya flag terpisah. | Uji URL langsung dan kombinasi parsial di F1/F5. Jangan menawarkan tombol bayar saat metode belum tersedia. Verifikasi cakupan OPERATIONS dan ANALYTICS sampai server. |
| B09 · P1 · tinggi | [Galeri](apps/api/src/modules/reality/reality.service.ts) mensyaratkan bukti terkini dalam 90 hari dan membatasi daftar 100. Penyimpanan SiteContent selalu privat. [Repositori katalog](apps/api/src/modules/catalog/infrastructure/repositories/prisma-catalog.repository.ts) membandingkan snapshot bukti, sedangkan getFullCatalog mengambil seluruh produk terbit cabang. | F3 menjaga kebijakan yang ada, menambah visibilitas kedaluwarsa, dan menguji daftar di atas batas. Jangan menerapkan umur bukti foto ke seluruh fakta. |

### Riwayat yang relevan

Pencarian nama proyek di artefak Antigravity menemukan delapan folder. Dua dikeluarkan karena membahas prototipe HTML terpisah dan penataan direktori induk. Enam walkthrough September 2026 yang tersisa menyebut checkout/pembayaran dan deployment, empat menyebut menu/katalog. Itu frekuensi pembahasan. Tidak ada dasar untuk menilai tingkat kegagalan, durasi, revisi, kualitas prompt awal atau menyalahkan pelaksana. Jejak Prisma pada catatan remediasi September dan kegagalan pemuatan lokal mendukung langkah generate eksplisit di F0. Kode terbaru mengungguli klaim historis.

## 2. Batas produk dan arsitektur

### Apa yang boleh dilihat pengunjung

1. Gunakan [fakta bisnis](docs/business/BUSINESS_TRUTH.md), [tingkat keyakinan](docs/business/DATA_CONFIDENCE.md) dan `VERIFIED_BRANCHES`. Rekaman cabang bertanggal 17 September 2026. Konfirmasi ulang alamat, jam, nomor dan rute sebelum peluncuran. Jetis Kulon memiliki telepon null. Prapen memiliki nomor publik tersendiri. Jangan turunkan WhatsApp dari nomor telepon.
2. Bedakan pengeluaran per orang dari harga item. [Transkripsi menu](docs/evidence/MENU_TRANSCRIPTION_DRAFT.md) masih draf. Jangan mengisi katalog dari foto buram, range belanja, data cabang lain atau fixture. Gunakan data uji berlabel hanya dalam lingkungan terisolasi.
3. Klik rute tetap tersedia saat layanan katalog gagal. Ketiadaan bukti harga, foto atau fasilitas hanya membatasi konten tersebut. Bedakan belum terverifikasi, tidak tersedia dan gagal dimuat.
4. Pertahankan pengalihan fitur pensiun dan riwayat datanya. Loyalitas, event, reservasi, coworking, franchise, pengiriman dan AI concierge memerlukan keputusan produk baru. Model Prisma yang tersisa tidak memberikan izin aktivasi.

### Aliran data yang dituju

| Jalur | Otoritas dan kontrak | Keputusan teknis |
|---|---|---|
| Informasi cabang | Snapshot kanonis bertanggal di types memasok HTML, metadata, JSON-LD dan tautan. API memetakan ID untuk operasi. | Resolver bersama menerima slug, memeriksa kecocokan ID dan menolak penggantian diam-diam. Selama belum ada publikasi cabang terverifikasi, edit admin tidak menimpa snapshot publik. |
| Menu | Staf menyunting draf, menyertakan sumber, memverifikasi snapshot dan menerbitkan. API memfilter kategori aktif, produk PUBLISHED, ketersediaan serta harga cabang. | Gunakan `GET /api/v1/catalog?branchId=…`, kunci query per cabang dan invalidasi saat terbit/ditarik. Putuskan perubahan harga di server. Batalkan permintaan usang. |
| Foto dan naskah | RealityService memeriksa sumber foto dan tanggal. SiteContent tetap draf hingga ada alur publikasi yang disetujui. | Jaga konflik versi dengan updatedAt. Berikan pilihan muat ulang dan bandingkan perubahan. Jangan menampilkan sumber privat di DTO publik. |
| Pemesanan | Web mengirim ID, jumlah, pilihan, konteks cabang dan total yang disetujui. API menghitung quote dan memeriksa ulang saat membuat order. | Pertahankan transaksi Prisma, kunci idempotensi, snapshot baris dan outbox. Efek eksternal berjalan setelah commit dengan deduplikasi dan rekonsiliasi. |
| Akses staf | Peran, identitas, kepemilikan, cabang, status dan kapabilitas diperiksa pada server untuk HTTP dan socket. | UI menampilkan hak efektif. Uji peran global secara eksplisit dan jalankan uji RLS memakai role runtime terbatas. Ikuti [panduan otorisasi OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). |

Pertahankan API NestJS sebagai aplikasi modular dan worker yang sudah ada. Skala web, API dan worker secara terpisah bila pengukuran menunjukkan antrean atau beban berbeda. Pemisahan layanan sekarang menambah koordinasi transaksi, observabilitas dan biaya pemulihan. Gunakan modul domain untuk aturan bisnis, repositori untuk persistensi, adapter untuk penyedia, dan kontrak bertipe untuk batas antarlapisan. Hindari duplikasi rumus uang dan penambahan LLM pada harga, hak akses, publikasi atau pembayaran.

Untuk Next.js, rujuk panduan lokal di masing-masing aplikasi, khususnya `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`, `14-metadata-and-og-images.md` dan `03-architecture/accessibility.md`. Render informasi publik stabil di server. Batasi komponen klien pada pemilih, pencarian, sesi, dialog, keranjang dan interaksi nyata. Pisahkan bagian keranjang dari jalur awal saat fitur mati. Ukur dampaknya sebelum menambah lapisan cache.

## 3. Desain yang akan diuji

**Pembacaan desain** untuk pengunjung ponsel dan staf cabang adalah papan menu warkop Surabaya dengan judul tegas, baris harga sejajar dan petunjuk lokasi yang mudah dibaca. Publik memakai ENERGY 2 / RHYTHM 3 / MOTION 1. Operasional memakai 1 / 1 / 1 agar posisi tombol tetap mudah diingat saat antrean berubah.

Pada skala 1–10 untuk variasi, gerak dan kepadatan, usulan publik adalah 7/2/4 dan staf 3/2/8. Penilaian desain awal DFII = 4 dampak + 5 kesesuaian + 4 kelayakan + 4 keamanan performa − 3 risiko konsistensi = **14**. Ini penilaian perencana. Uji dengan pengguna diperlukan karena gaya papan yang terlalu rapat dapat menyulitkan pembacaan harga dan alamat.

### Komposisi dan interaksi

| Layar | Fokus dan susunan | Keadaan yang wajib terlihat |
|---|---|---|
| Beranda | Nama warkop dan jam sekali saja. Di bawahnya tampilkan Jetis Kulon dan Prapen sebagai dua baris papan dengan kawasan, alamat pendek dan tautan rute. Sisipkan foto asli bila izin dan konteks cabangnya jelas. | Tanpa foto, biarkan papan memenuhi ruang. Pengunjung tetap bisa membuka alamat tanpa API menu atau login. |
| Daftar dan detail cabang | Daftar untuk membandingkan kawasan. Pada detail, tampilkan alamat lengkap, Plus Code, jam, layanan dan aksi rute. Kontak mengikuti cabang. | Slug asing memicu 404. Tampilkan alamat yang dapat disalin bila peta tidak terbuka. Beri umpan balik jika salin gagal. |
| Menu | Nama cabang selalu terbaca sebelum kategori. Nama item boleh membungkus, harga rata kanan, opsi di bawah nama. Pencarian dan kategori hanya tampil saat ada isi yang dapat dipilah. | Pisahkan memuat, cabang belum terhubung, belum terbit, pencarian kosong, gagal, stok habis dan tersedia. Tampilan baca tetap berguna ketika pemesanan mati. |
| Galeri, tentang, kontak | Foto berizin dikelompokkan menurut cabang. Cerita memakai fakta yang bisa dilacak. Kontak mengarah ke rute atau telepon yang benar. | Galeri kosong menawarkan lokasi. Kesalahan jaringan menyediakan aksi coba lagi. Hindari testimoni, penghitung, riwayat dan FAQ tanpa sumber. |
| Akun dan checkout | Satu keputusan per layar. Tampilkan cabang, jenis layanan, rincian biaya dan total sebelum konfirmasi. Status pesanan menyertakan tindakan berikutnya yang sah. | Akses kedaluwarsa, OTP salah, total berubah, metode mati, pembayaran tertunda, stok berubah atau permintaan terputus tidak boleh menampilkan sukses semu. |
| Admin dan staf | Kelompokkan navigasi menurut pekerjaan. Editor melihat daftar yang perlu ditinjau. Kasir melihat shift dan transaksi. Dapur melihat pesanan yang perlu diproses berikutnya. | Tampilkan konteks cabang dan hak akses, versi konflik, koneksi terputus, status tersimpan, waktu pembaruan dan hasil penyegaran. |

**Contoh naskah usulan** untuk cabang Prapen saat API berhasil mengembalikan daftar kosong adalah “Menu Prapen belum diterbitkan.” Saat API gagal, gunakan “Menu Prapen belum bisa dimuat.” dengan tombol “Coba lagi”. Bila pencarian kosong, gunakan “Tidak ada menu yang cocok.” dan “Hapus pencarian”. Untuk lokasi gunakan “Buka rute ke Jetis Kulon”. Hubungkan tiap kalimat ke keadaan data yang sesuai.

### Token dan alasan

- Pertahankan [tema bersama](packages/ui/src/theme.css) dan emblem yang tersedia. Motif pengenal berupa nama cabang besar, garis pemisah tipis dan kolom kanan berisi harga atau tujuan rute. Ini memudahkan pembaca memindai papan tanpa membuka tiap item.
- Uji Plus Jakarta Sans tebal pada judul dan Karla untuk isi sebagai calon pengganti Inter. Bandingkan dengan set terpasang pada teks Indonesia yang sama sebelum mengganti font. Gunakan angka tabular untuk rupiah dan waktu. Batasi mono pada kode atau struk. Mulai isi 1rem dengan tinggi baris 1,55, artikel sekitar 65ch dan judul fluid. Jangan memuat kedua set untuk pengunjung.
- Usulkan skala ruang 4/8/12/16/24/32/48/64 px. Dekatkan nama dengan harga, beri jarak lebih antarbagian. Radius kecil untuk input, sedang untuk panel. Bayangan hanya pada dialog yang menutupi konteks. Gunakan pin untuk lokasi dan telepon untuk panggilan dengan label. Hindari kilau, latar berpola dan animasi otomatis.
- Gunakan kontrol asli dan pertahankan tema terang serta gelap. Selaraskan pilihan tersimpan dengan tema saat render pertama. Uji pergantian tanpa kedipan, ikon hilang atau peringatan hydration. Transisi singkat pada aksi pengguna saja, matikan gerak nonesensial ketika reduced motion aktif.

Rasio berikut dihitung dengan `antislop-human/contrast-check.py` pada warna solid dari tema. Angka ini tidak mengukur seluruh halaman. Gunakan batas [W3C untuk kontras teks](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) tanpa membulatkan saat mengambil keputusan.

| Depan / latar | Rasio | Penggunaan |
|---|---:|---|
| `#201f21` / `#fbf7f2` | 15,39:1 | Teks utama tema terang |
| `#f8fafc` / `#0a0a0c` | 18,91:1 | Teks utama tema gelap |
| `#f59e0b` / `#fbf7f2` | 2,01:1 | Larang sebagai teks atau satu-satunya indikator fokus di atas krem |
| `#825426` / `#fbf7f2` | 6,07:1 | Tautan dan fokus di atas krem |
| `#f59e0b` / `#0a0a0c` | 9,21:1 | Penekanan dan fokus pada kanvas gelap |
| `#201f21` / `#f59e0b` | 7,64:1 | Teks tombol utama di atas amber |

Definisikan peran warna fokus dan aksi per tema di paket UI. Uji ulang pada kartu, input, disabled, hover, status dan bagian paling terang dari foto. Teks biasa minimal 4,5:1. Teks besar sesuai definisi WCAG, batas kontrol dan penanda fokus yang diperlukan minimal 3:1. Gunakan teks bersama warna untuk setiap status.

### Tata letak yang perlu dibuktikan

| Kondisi | Perilaku |
|---|---|
| Ponsel sempit | Satu kolom. Letakkan rute di bawah alamat saat tidak muat. Pertahankan harga dalam baris terpisah jika perlu. Dock maksimal lima tujuan, akses staf melalui menu berlabel. Sisakan tinggi dock dan safe area hingga baris terakhir. |
| Tablet atau layar terbagi | Papan dan ringkasan cabang dapat berdampingan ketika nama terpanjang muat. Editor beralih dari dialog sempit ke panel. Beri tabel lebar daerah gulir lokal berlabel bila reflow menghilangkan perbandingan. |
| Desktop | Sejajarkan kolom nama dan harga, batasi panjang paragraf. Gunakan ruang tambahan untuk konteks cabang atau ringkasan pesanan. Navigasi staf dapat dilipat dengan label yang tetap dapat dibaca pembaca layar. |

Pilih breakpoint saat konten mulai bertabrakan. Uji sapuan lebar dan sampel 320, 375, 390, 600, 768, 1024, 1280 dan 1440 px di kedua tema, orientasi lanskap, teks 200%, keyboard virtual dan label panjang. Sasaran internal area sentuh minimal 44 × 44 px dengan jarak 8 px. Pastikan fokus terlihat, tidak ada gulir horizontal halaman atau isi yang dipotong oleh overflow tersembunyi.

Belum ada referensi luar yang diminta. Untuk regresi visual, gunakan tangkapan lokal sebelum dan sesudah pada state identik dengan versi browser, viewport, DPR, tema, font dan data yang dicatat. Tinjau juga zoom 90% dan 110%. Jika kelak pemilik menyetujui referensi, gunakan antislop-pixel untuk mengukur spesifikasi terlebih dahulu. Jangan menimpa pohon komponen yang sudah berfungsi. Konfirmasi aset baru dan hak penggunaannya sebelum dibuat atau dipublikasi.

## 4. Urutan pelaksanaan

Jalur publik **F0 → F1 → F2 → F3 → F7** dapat selesai dengan katalog kosong yang benar. F4 dapat mulai setelah kontrak F1 dan komponen F2 stabil. F5 bergantung pada publikasi F3 serta kendali akses F4. F6 untuk operasi transaksi memerlukan F4 dan F5. Jalankan F7 lagi untuk setiap perluasan. Rilis publik hanya dapat mendahului pekerjaan internal jika seluruh jalur yang belum siap terbukti tertutup atau terisolasi.

Ukuran S berarti perubahan lokal satu komponen atau kontrak. M melintasi satu alur beserta tesnya. L melintasi beberapa aplikasi, penyedia atau persistensi dan harus dipecah menjadi PR terpisah. Peran di bawah merupakan usulan penanggung jawab. Estimasikan hari kerja setelah F0 mengukur waktu build, ketersediaan lingkungan dan kapasitas tim.

### F0 · Baseline yang dapat diulang · M · Platform dan QA

1. **PR 01** catat SHA, selisih main, status Git, versi perkakas dan hasil pertama beserta kegagalannya. Siapkan worktree pengujian bersih, dependensi terkunci, generate Prisma sebelum unit, PostgreSQL dan Redis khusus tes. Tolak URL nonlokal untuk fixture.
2. **PR 02** pisahkan profil publik dengan flag mati dan profil transaksi sintetis. Deklarasikan input build yang memengaruhi hasil di Turbo. Bandingkan hasil cold build dan warm cache ketika satu flag dibalik. Jalankan unit serta browser untuk keduanya dengan harapan berbeda.
3. Rekam kondisi awal delapan URL publik dan alur inti staf, termasuk ukuran JS per rute, permintaan, kesalahan konsol, tangkapan dua tema dan hasil axe. Tandai tes yang gagal sejak awal. Selaraskan label README dengan bukti yang tersedia.

**Lulus bila** dua build menghasilkan perilaku sesuai profil, tidak ada data uji pada profil publik dan semua kegagalan diketahui pemiliknya. **Pemulihan** kembalikan konfigurasi pipeline sebelumnya dan tahan promosi bila hasil build tidak dapat ditelusuri. Jangan menghapus bukti kegagalan.

### F1 · Kebenaran informasi dan batas akses · L · API, web dan platform

1. **PR 03** perbarui manifest, offline HTML, metadata, footer dan segmen admin berdasarkan fakta yang sah. Tambah tes HTML hasil render dan manifest ke kontrak. Periksa tautan eksternal, kontak per cabang dan perbedaan antara CTA publik dan hak staf.
2. **PR 04** batasi Cache Storage pada daftar aset statis publik berversi dengan origin yang cocok persis. Kecualikan API, payload RSC, akun, pesanan, pembayaran, respons privat dan konten cabang dinamis. Hapus hanya cache milik aplikasi versi lama. Uji upgrade worker lama, mode offline, logout lalu login akun berbeda, dan data menu yang ditarik.
3. **PR 05** buat resolver cabang bersama. Untuk tautan detail ke menu, usulkan `/menu?cabang=prapen` dengan slug tervalidasi. Prioritaskan pilihan eksplisit, lalu pilihan tersimpan yang sah. Default hanya saat belum ada pilihan. Ganti cabang setelah konfirmasi bila ada isi keranjang yang terdampak. Bersihkan konteks meja dan quote lama.
4. **PR 06** dokumentasikan kebijakan kapabilitas untuk rute langsung, tautan, endpoint dan tindakan. Bedakan akses pelanggan, staf cabang dan peran global. Pisahkan izin melihat status pesanan lama dari izin membuat pesanan baru. Periksa input DTO, kepemilikan data, izin socket, upload, batas permintaan dan log tanpa data sensitif.

**Lulus bila** seluruh B02–B05 punya tes regresi, profil publik tidak bisa memulai transaksi, sesi lama tidak muncul kembali dan data cabang tidak bercampur saat respons tiba terbalik. **Pemulihan** gunakan versi publik statis terverifikasi, nonaktifkan penulisan terkait dan kirim worker korektif dengan versi baru bila cache lama masih mengendalikan klien.

### F2 · Papan cabang dan navigasi · M · Desain dan web

1. **PR 07** selaraskan DESIGN.md, theme.css, globals web/admin dan primitif tombol, input, dialog, drawer, toast dan tabel. Tambah contoh state, tes keyboard dan kontras. Jaga kompatibilitas token lama hingga semua pemakai pindah.
2. **PR 08** kerjakan satu alur lengkap dari beranda ke detail Prapen dan rute. Validasi bersama pemilik sebelum memperluas pola ke Jetis Kulon, daftar cabang, kontak dan tentang. Selaraskan header, dock, footer, pilihan cabang, skip link, status offline dan tombol kembali.
3. Uji tugas tanpa arahan dengan pengunjung baru dan staf. Minta mereka membuka rute Prapen, mencari telepon Jetis, lalu membedakan harga item dari kisaran pengeluaran. Catat berhasil mandiri, salah cabang, waktu dan alasan berhenti. Salah cabang atau salah tafsir harga memblokir perluasan desain.

**Lulus bila** rute benar dapat dicapai dari beranda dalam paling banyak dua aktivasi tanpa login, Jetis tidak menampilkan panggilan dan halaman berfungsi saat katalog mati. **Pemulihan** kembalikan komposisi sebelumnya per rute dengan tetap memakai kontrak F1.

### F3 · Menu, galeri dan penemuan lokal · L · Konten, katalog dan web

1. **PR 09** lengkapi `DRAFT → REVIEW → VERIFIED → PUBLISHED` sesuai [CatalogService](apps/api/src/modules/catalog/application/services/catalog.service.ts). Uji arsip, pengembalian ke tinjauan dan konflik pembaruan. Pastikan perubahan harga, override, ketersediaan, foto atau opsi yang memengaruhi harga membatalkan bukti terkait. Periksa ulang versi sebelum commit agar editor kedua tidak menerbitkan snapshot lama.
2. **PR 10** tampilkan daftar menu per cabang menurut bagian 3. Tambah aksi coba lagi pada error, pertahankan pilihan ketika kembali dari detail, bedakan produk sah tanpa foto dari foto gagal dimuat. Uji cabang kosong bersamaan dengan cabang berisi fixture yang hanya diizinkan di tes.
3. **PR 11** siapkan alur galeri dari unggah atau URL yang diizinkan ke tinjauan sumber, hak tayang, cabang dan tanggal. Uji batas 90 hari, tanggal masa depan dan penarikan. Jangan aktifkan publikasi SiteContent hanya dengan menyimpan draf.
4. **PR 12** cocokkan canonical, judul, deskripsi, Open Graph, sitemap, robots dan JSON-LD dengan isi delapan URL. Uji 404 untuk slug asing, pengalihan lama, noindex area privat/admin/preview dan canonical menu tanpa duplikasi parameter. Gunakan gambar sosial hanya bila aset disetujui.

**Lulus bila** produk atau foto yang ditarik hilang dari daftar, tautan dan quote berikutnya. Pengguna masih dapat menemukan cabang saat konten kosong. **Pemulihan** tarik publikasi bermasalah, invalidasi cache terkait, simpan versi dan bukti sebelumnya. Jangan mengembalikan harga lama tanpa verifikasi.

### F4 · Identitas dan pekerjaan staf · L · Identitas, admin dan QA

1. **PR 13** petakan login, register, OTP, callback, account, profile dan riwayat ke satu kebijakan sesi. Uji refresh bersamaan, keluar di tab lain, perubahan peran, sesi dicabut, OTP kedaluwarsa atau dipakai ulang, pembatalan OAuth serta kembali ke tujuan internal yang sah. Bersihkan query, socket dan data lokal milik akun sebelumnya.
2. **PR 14** cocokkan [batas sesi admin](apps/admin/src/components/auth/admin-session-boundary.tsx), navigasi, controller dan query DB. Buat matriks rute × tindakan × peran × cabang. Simpan keputusan mengapa akses global diperlukan. Verifikasi penolakan di API meski kontrol UI disembunyikan. Terapkan validasi server, perlindungan permintaan lintas situs untuk mutasi berbasis cookie, batas unggahan dan pembatasan percobaan login.
3. **PR 15** pecah halaman branches, inventory dan marketing berdasarkan tanggung jawab formulir, daftar, akses data dan mutasi. Mulai dengan tes perilaku saat ini. Gunakan validasi per bidang, proteksi perubahan belum tersimpan, versi untuk konflik, pesan kegagalan yang dapat ditindaklanjuti dan pembacaan kembali dari API setelah simpan.
4. **PR 16** perbaiki alur tinjauan products, gallery dan site-content. Tampilkan sumber, versi, alasan penolakan, perubahan yang menuntut verifikasi ulang dan jejak aktor. Bedakan hak menyunting, meninjau dan menerbitkan. Konfirmasi pemisahan peran dengan pemilik.

**Lulus bila** akun pelanggan tidak memasuki portal, staf terbatas pada cabang yang sah, dua editor tidak saling menimpa, dan reload mengembalikan data tersimpan. **Pemulihan** kembalikan UI per modul, pertahankan pemeriksaan server serta log audit dan hentikan mutasi bertentangan sampai rekonsiliasi selesai.

### F5 · Keranjang, pesanan dan pembayaran · L · Ordering dan integrasi

1. **PR 17** selaraskan drawer, cart, checkout dan pelacakan. Gunakan `/api/v1/orders/quote/guest` untuk tamu dan `/api/v1/orders/quote` setelah autentikasi. Jangan tampilkan total yang sudah usang saat cabang, jumlah, catatan, opsi atau sesi berubah. Tampilkan pembagian estimasi per orang secara terpisah dari transaksi tunggal.
2. **PR 18** periksa ulang persediaan, kategori, harga akhir dan `expectedTotal` pada batas transaksi. Pertahankan satu `Idempotency-Key` untuk satu maksud pengguna. Permintaan identik sesudah timeout mengembalikan order yang sama. Payload berbeda dengan kunci sama harus ditolak. Validasi constraint DB dan satu outbox untuk efek logis yang sama. Uji klik ganda, dua tab, stok terakhir dan kegagalan tengah transaksi pada DB terisolasi.
3. **PR 19** pisahkan pesanan tersimpan dari pembayaran berhasil. Inisiasi Snap hanya bila diizinkan, gunakan tujuan redirect yang diperbolehkan dan verifikasi notifikasi dengan kontrak penyedia. Cocokkan order, nominal dan status yang sah. Simpan hasil duplikat secara idempoten. Status yang terlambat tidak boleh memundurkan hasil final. Rute sukses hanya membuka status server.
4. **PR 20** siapkan daftar rekonsiliasi pesanan tertunda. Uji callback datang sebelum browser kembali, pembayaran gagal setelah order dibuat, kedaluwarsa, callback berulang dan koneksi putus. Uji ulang dengan sandbox terpisah setelah mendapat izin. Tentukan pemilik pembatalan dan pengembalian dana sebelum aktivasi.

**Lulus bila** setiap skenario memiliki jejak order, pembayaran, stok dan audit yang konsisten. Nol duplikasi debit, order atau efek stok pada skenario yang disepakati. **Pemulihan** tutup pembelian baru dan inisiasi pembayaran, tetap terima notifikasi sah untuk transaksi berlangsung, lalu rekonsiliasi. Jangan memutar ulang pembayaran otomatis atau menghapus riwayat.

### F6 · Operasi cabang, analitik dan komunikasi · L · Operasional dan platform

1. **PR 21** validasi kode QR terhadap meja aktif dan cabang saat ini. Hapus konteks meja saat berganti cabang. Uji scan ganda, meja nonaktif, panggilan pelayan dan koneksi terputus. Lakukan uji fisik per cabang sebelum mengaktifkan QR publik.
2. **PR 22** uji satu sesi kerja lengkap. Buka shift, catat penjualan dan pergerakan kas, teruskan pesanan ke dapur, segarkan sesudah reconnect, tutup shift dan cocokkan selisih. Uji dua kasir menutup bersamaan. Perbarui tampilan lewat socket dengan sinkronisasi ulang dari API jika ada celah. Lepas listener, timer dan subscription saat keluar atau pindah cabang.
3. **PR 23** definisikan penjualan berdasarkan status yang disetujui, zona Asia/Jakarta, periode dan koreksi. Rekonsiliasi angka dengan transaksi dasar. Sediakan tabel untuk setiap grafik dan bedakan nilai nol dari data belum tersedia. Uji pergantian hari pada gerai 24 jam.
4. **PR 24** periksa persetujuan penerima dan opt-out, cakupan cabang, penguncian dispatch BullMQ, ID pengiriman, retry terbatas, antrean gagal dan pemulihan setelah worker mati. Simulasikan penyedia gagal serta notifikasi internal gagal setelah penyedia menerima pesan. Jangan mengirim ulang pesan yang sudah diterima penyedia. Uji lokal dengan penerima sintetis saja.

**Lulus bila** status dapur konsisten setelah reconnect, penutupan shift tunggal, selisih kas dapat dilacak dan pesan tidak ganda. **Pemulihan** jeda worker dan fitur baru per cabang bila dukungannya sudah diuji. Jika flag hanya global, tutup secara global. Simpan antrean dan sediakan prosedur pencatatan manual yang disetujui staf.

### F7 · Validasi dan rilis bertahap · L · Platform, QA dan pemilik

1. **PR 25** pisahkan smoke test API, web dan admin. Gunakan URL dari hasil deploy tiap lingkungan, identitas build dan SHA. Wajib ada job deploy sukses untuk layanan yang diminta. Kondisi semua job terlewati tidak boleh menghasilkan bukti sukses. Pastikan akses preview terlindungi tetap terkontrol.
2. **PR 26** bangun [image API](apps/api/Dockerfile) dan jalankan hasilnya dengan konfigurasi staging. Uji pemuatan Prisma, koneksi DB/Redis, `/health/live` dan `/health`. Verifikasi web, login admin, indeks publik, header privat, versi worker, CSP, asal API dan perilaku error sebenarnya.
3. **PR 27** lakukan latihan pemulihan, ukur performa, tinjau izin konten dan keputusan tiap fitur. Kunci artefak kandidat, catat hasil CI akhir dan lakukan uji penerimaan pada staging. Rilis production hanya setelah keputusan pemilik untuk layanan dan SHA tersebut.

**Lulus bila** setiap bukti pada bagian 7 sesuai lingkungan dan versi yang dinilai. **Pemulihan** arahkan lalu lintas ke artefak kompatibel terakhir, pertahankan skema kompatibel, pulihkan worker secara terkendali, lalu ulangi smoke dan rekonsiliasi. Hindari restore yang menghilangkan transaksi baru.

## 5. Matriks cakupan dan keputusan fitur

| Lingkup | Rute atau fungsi yang harus diuji | Penanggung jawab dan syarat |
|---|---|---|
| Web publik | `/`, `/outlets`, `/outlets/[slug]` untuk `/outlets/jetis-kulon` dan `/outlets/prapen`, `/menu`, `/contact`, `/gallery`, `/about` | F2–F3. Data dan tautan sesuai sumber, ada fallback yang jujur. |
| Web identitas | `/auth`, `/auth/callback`, `/login`, `/register`, `/otp`, `/account`, `/profile` | F4. Pastikan pengalihan, sesi, hak, pemulihan dan noindex. |
| Web transaksi | `/cart`, `/checkout`, `/checkout/status`, `/checkout/success`, `/payment/status`, `/orders`, `/orders/[id]`, `/orders/[id]/thankyou`, `/order/track/[orderId]` | F5. Uji alias dan detail milik akun sendiri, gagal bayar dan akses saat penjualan ditutup. |
| Web meja dan offline | `/qr/[code]`, `/table/[tableId]`, `/offline` serta `/offline.html` | F1/F6. Status koneksi, meja sah, cache dan coba lagi. |
| Portal staf | `/login`, `/`, `/users`, `/settings`, `/branches`, `/products`, `/inventory`, `/gallery`, `/site-content` | F4. Uji tiap peran dan cabang, termasuk akses langsung, simpan, konflik dan reload. |
| Operasi staf | `/orders`, `/pos`, `/pos/shifts`, `/shifts`, `/kitchen`, `/tables`, `/analytics`, `/marketing` | F6. Periksa efek DB dan hak efektif sebelum memperlihatkan tindakan. |

Semua aktivasi berikut adalah usulan. Inventaris flag saat ini memakai nilai string `true`. Jangan menyamakan keberadaan flag dengan penegakan di semua jalur. Terapkan keputusan efektif pada server dan turunkan status aman ke web. Perubahan flag publik yang masuk bundel memerlukan build baru. Siapkan pemutus di server untuk tindakan berisiko.

| Flag | Syarat tambahan untuk mengaktifkan | Perilaku aman saat mati |
|---|---|---|
| PUBLIC_ORDERING | Menu terbit, penerimaan order oleh staf, metode penyelesaian tersedia, uji F5 | Baca menu dan status lama sesuai hak, tutup quote dan order baru pelanggan |
| ONLINE_PAYMENT | Konfigurasi penyedia dan rekonsiliasi lulus, ada kebijakan pembatalan | Hentikan Snap baru, teruskan pemrosesan notifikasi sah terdahulu |
| QR_ORDERING | Kode fisik cocok dengan cabang dan meja aktif | Jangan tawarkan scan atau resolve kode publik |
| TABLE_ORDERING | Meja terpetakan dan staf siap menangani layanan | Jangan tawarkan dine-in yang mensyaratkan meja. Takeaway hanya bila seluruh syaratnya terpenuhi |
| OPERATIONS | Matriks peran dan prosedur shift disetujui | Bedakan pintasan portal dengan izin operasi. Jangan memutus akses penutupan transaksi berjalan |
| ANALYTICS | Angka dapat direkonsiliasi dan pemilik menyetujui akses | Sembunyikan laporan bersyarat, jangan tampilkan angka pengganti |

Uji semua 64 kombinasi enam boolean pada fungsi keputusan murni. Jalankan browser untuk profil semua mati, katalog baca saja, takeaway saja, QR tanpa meja, order tanpa pembayaran, staf tanpa hak dan profil transaksi sintetis lengkap. Jika pilot hanya satu cabang, tambahkan kebijakan per cabang dan tes isolasi sebelum pilot. Flag global tidak cukup untuk membatasi peluncuran.

## 6. Kinerja, biaya dan ketahanan

| Bagian | Kompleksitas sasaran dan kompromi | Cara membuktikan |
|---|---|---|
| Pencarian menu | Untuk n item dengan total panjang teks L, normalisasi sekali O(L) waktu dan ruang. Penyaringan literal sederhana O(L) untuk panjang kueri terbatas, hasil O(k). | Ukur katalog nyata dan sintetis terpisah. Pindahkan pencarian ke server bila biaya unduh atau render melewati anggaran. |
| Quote | Ambil produk dan opsi sekaligus. Indeks sementara berbasis Map memberi O(i + o) rata-rata untuk i baris dan o opsi yang dimuat, ruang O(i + o), di luar I/O dan aturan promosi. | Bandingkan jumlah query untuk keranjang kecil dan besar. Periksa duplikasi ID dan opsi, hindari satu query per baris. |
| Riwayat, galeri, log | Cursor stabil waktu dan ID dengan indeks sesuai filter. Target O(log N + k) untuk index seek dan k hasil pada kondisi selektif, ruang aplikasi O(k). | Tinjau EXPLAIN ANALYZE di salinan uji, biaya tulis indeks dan pagination ketika ada insert bersamaan. Uji rekaman ke-101 di galeri admin. |
| Pengiriman | Pecah r penerima menjadi batch b. O(r) pekerjaan dasar, O(b) memori tiap worker di luar retry. | Ukur lag, throughput dan batas penyedia. Batasi concurrency sebelum menambah worker. |

Big-O di atas memodelkan biaya algoritme yang diusulkan. Untuk halaman publik, ukur p75 terpisah untuk desktop dan ponsel dengan target LCP ≤ 2,5 detik, INP ≤ 200 ms, CLS ≤ 0,1 sesuai [Core Web Vitals](https://web.dev/articles/vitals). Sebelum ada sampel lapangan memadai, laporkan hanya ukuran bundel, waterfall dan hasil lab dengan perangkat, jaringan dan jumlah pengulangan. Sisihkan ruang gambar dan banner. Prioritaskan hanya gambar utama yang benar-benar menjadi LCP, tunda media di bawah lipatan dan skrip pihak ketiga.

Untuk API, sepakati target p95, p99, error rate, throughput, waktu pemulihan dan kehilangan data maksimum bersama operator setelah F0. Ukur beban normal, puncak, lonjakan dan pemulihan dengan data sintetis pada lingkungan terisolasi. Catat pool DB, lock wait, Redis, backlog, retry, konsumsi memori dan jumlah duplikasi. Jangan menyatakan kapasitas berdasarkan smoke test.

Hitung biaya bulanan dari pemakaian compute web/API/worker, penyimpanan dan backup PostgreSQL, Redis, media dan bandwidth, observabilitas, tarif transaksi dan pesan. Gunakan penawaran penyedia dan volume nyata saat tersedia. Pisahkan biaya tetap, biaya per transaksi dan biaya latihan staging. Tahan pengadaan sebelum pemilik menyetujui anggaran.

Untuk setiap migrasi, periksa ketergantungan data lama terlebih dahulu. Utamakan penambahan kompatibel, backfill bertahap yang bisa dilanjutkan, rekonsiliasi jumlah dan nilai, lalu perpindahan pembaca. Penghapusan hanya pada perubahan terpisah setelah persetujuan dan latihan restore. Jangan menjalankan reset atau seed tes pada basis data operasional.

## 7. Bukti penerimaan dan keputusan rilis

### Urutan verifikasi untuk implementasi

Jalankan di checkout kandidat yang bersih. Gunakan Node 24.20.0 dan pnpm 9.0.0. Untuk audit scope, isi `SCOPE_BASE_SHA` dan `SCOPE_HEAD_SHA` dari rentang PR yang benar. Pastikan PostgreSQL, Redis dan penyedia tiruan khusus tes sudah terisolasi sebelum perintah migrasi, Turbo test atau Playwright. Jangan menyalin isi .env ke laporan.

| Urutan | Perintah dari root | Bukti yang disimpan |
|---|---|---|
| 1 | `git status --short --branch`, `git rev-parse HEAD`, `fnm exec --using=24.20.0 pnpm exec node -v` | SHA, status worktree, versi runtime dan versi pnpm |
| 2 | `pnpm install --frozen-lockfile`, `pnpm --filter @warkop-yareh/database run db:generate` | Lockfile tidak berubah, client sesuai schema |
| 3 | `pnpm audit:scope`, `pnpm audit:reality`, `pnpm test:contracts` | Rentang yang diperiksa, hasil lengkap, pemeriksaan yang dilewati |
| 4 | `pnpm --filter @warkop-yareh/database run db:migrate:deploy` khusus DB tes | Daftar migrasi dan hasil uji akses role runtime |
| 5 | `pnpm exec turbo run typecheck --force`, `pnpm exec turbo run lint --force -- --max-warnings=0`, `pnpm exec turbo run build --force` | Log tanpa cache, ukuran artefak dan identitas profil build |
| 6 | `pnpm exec turbo run test --force`, `pnpm --filter @warkop-yareh/api run test:e2e` | Unit, persistensi, RLS, konkurensi serta API E2E sebagai hasil terpisah |
| 7 | `pnpm test:e2e` setelah build sesuai profil dan instalasi browser | Trace, laporan, konsol dan tangkapan. Tambah proyek WebKit di samping Chromium serta uji perangkat nyata untuk kamera, instalasi dan keyboard. |
| 8 | Build dan smoke container, tinjau dependensi produksi, lisensi, secret scan teredaksi dan perubahan hak DB | Versi image, temuan beserta disposition dan langkah pemulihan |

Pada Windows, awali perintah pnpm di baris 2–7 dengan `fnm exec --using=24.20.0`. [Turbo](turbo.json) saat ini menghubungkan api#test ke test:persistence tanpa cache. [Jest E2E](apps/api/test/jest-e2e.json) mengecualikan checkout dan operations. Bila perlu menjalankannya sendiri, gunakan `pnpm --filter @warkop-yareh/api run test:persistence` yang menjalankan test:checkout lalu test:operations. Jangan menjalankan suite yang memakai fixture sama secara paralel.

### Skenario wajib untuk setiap kandidat

| ID | Uji | Hasil yang wajib dibuktikan |
|---|---|---|
| T01 | Ponsel, beranda, pilih tiap cabang, buka peta, kembali | Tujuan peta sesuai alamat dan Plus Code, posisi tetap, aksi telepon hanya pada Prapen |
| T02 | Pilih Prapen, API lambat atau hanya memuat Jetis, lalu retry | Tidak pernah tampil harga Jetis berlabel Prapen. Pesan error berbeda dari daftar kosong. |
| T03 | Dua editor mengubah produk dan foto, salah satu menarik publikasi | Konflik versi terlihat, perubahan tidak hilang, bukti usang tidak bisa dipakai untuk terbit ulang |
| T04 | Semua flag mati, akses langsung cart, checkout, QR, status, admin | Tidak ada transaksi baru dari pelanggan, status sah tetap dapat dibaca pemilik, API menolak akses di luar hak |
| T05 | Login, OTP, refresh bersamaan, logout, akun kedua, offline, online | Tidak ada tampilan data akun pertama, retry tidak menggandakan mutasi, worker hanya menyimpan aset yang diizinkan |
| T06 | Tamu mengubah jumlah, masuk, harga berubah, konfirmasi ulang, kirim ganda | Total akhir berasal dari server dan disetujui pengguna, satu order serta satu efek stok |
| T07 | Putus setelah order tersimpan, buka kembali, callback ganda dan terlambat | Pemulihan menggunakan order yang sama. Hasil pembayaran sesuai catatan server dan penyedia |
| T08 | Kasir dan dapur, ganti cabang, reconnect, penutupan shift serentak | Tidak ada data silang, status dan selisih kas sama setelah reload, satu penutupan |
| T09 | Simulasi dispatch gagal lalu pulih, pengguna menarik izin | Tidak ada pesan baru ke penerima yang keluar, hasil per penerima dapat diaudit |
| T10 | Preview, staging, production, URL privat, versi worker dan rollback | URL dan SHA sesuai target, indeks hanya untuk publik yang disetujui, layanan pulih pada versi kompatibel |

Perluas [discovery](apps/web/e2e/discovery.e2e.ts), [commerce](apps/web/e2e/commerce.e2e.ts) dan [admin-operations](apps/web/e2e/admin-operations.e2e.ts). Untuk fitur mati, lakukan uji penolakan. Tandai jalur aktif yang belum mendapat izin sebagai belum diuji. Jangan menghitungnya sebagai lulus.

### Pemeriksaan desain sebelum penggabungan

- **Fungsi dan kejujuran.** Catat per kontrol rute, peran, tema, viewport, input, reaksi yang diharapkan, reaksi aktual, error konsol dan bukti. Coba semua tautan, dropdown, tombol kembali, pencarian, formulir, dialog, retry, keadaan kosong, lambat, akses ditolak dan koneksi putus. Tidak boleh ada aksi mati, angka palsu atau klaim yang tidak bersumber.
- **Tujuan visual.** Tinjau setiap warna, ikon, garis, foto, gerak dan elevasi terhadap fungsi pada bagian 3. Verifikasi dimensi media, keterbacaan di latar tersulit dan pemuatan font. Ukur perbedaan visual pada state yang sama lalu jelaskan perubahan yang disengaja.
- **Karakter.** Periksa apakah pembaca dapat menemukan cabang dan aksi utama tanpa bergantung pada logo, apakah pola papan tetap konsisten, dan apakah perubahan kepadatan membantu staf. Hapus elemen yang bersaing dengan harga atau rute.
- **Aksesibilitas dan ketahanan.** Gunakan axe, keyboard dan pembaca layar. Periksa lang, title, landmark, satu H1, urutan heading, skip link, label terlihat, nama ikon, alt, target sentuh, pointer, hover, active, disabled dan live region. Tab dan Shift+Tab mengikuti urutan visual. Escape menutup dialog dan mengembalikan fokus. Uji zoom, forced colors, reduced motion serta kedua tema. Target nol temuan serious/critical. Jangan klaim kepatuhan penuh dari pemindai otomatis.

Pada PR yang menyentuh komentar, pertahankan alasan aturan bisnis, privasi, transaksi dan batas penyedia. Hapus narasi langkah atau banner yang mengulang kode. Pisahkan pembersihan komentar murni dari perubahan perilaku. Hindari skrip yang menulis ulang CSS atau sumber lewat substitusi teks.

### Gerbang rilis

| Lingkungan | Bukti wajib | Kondisi sekarang |
|---|---|---|
| Lokal | Log awal dan ulang dengan exit code, build dua profil, DB/Redis, browser dan container | [Hasil dan batas pengujian](docs/release/LOCAL_QA.md) |
| CI | URL run final beserta SHA aktual, seluruh job wajib lulus dan artefak tersimpan. Ulang jika kandidat berubah | Belum diverifikasi |
| Staging | URL web, admin dan API yang tepat, SHA, data terisolasi, uji peran, pemulihan, provider sandbox untuk fitur terkait dan penerimaan pemilik | Belum diverifikasi |
| Production | Otorisasi eksplisit, versi aktif, pemeriksaan independen domain dan konten, observasi error serta rekonsiliasi | NO-GO |

Gunakan [runbook migrasi](docs/release/PRODUCTION_MIGRATION_RUNBOOK.md) setelah memeriksa kecocokannya dengan [CD](.github/workflows/cd.yml). Workflow membedakan konfirmasi migrasi `MIGRATE_PRODUCTION` dari deploy `DEPLOY-PROD`. Teks dalam rencana ini tidak memberikan izin menjalankan keduanya.

Siapkan dasbor dengan ID korelasi yang tidak memuat identitas pribadi, versi build, error per rute, usia antrean, kegagalan quote dan selisih rekonsiliasi. Tentukan siapa yang berjaga, batas peringatan dan periode observasi sebelum pilot. Hentikan perluasan jika ada salah cabang, data privat muncul pada akun lain, transaksi ganda, ketidaksesuaian nominal, migrasi gagal atau identitas build keliru. Simpan waktu, cakupan, bukti sebelum dan sesudah, keputusan serta penanggung jawab penutupan insiden.

## 8. Keputusan berikutnya

Pemilik menyetujui implementasi lokal seluruh fase. Nomor PR menandai paket pekerjaan dalam rencana. Status implementasi dan pemeriksaan yang masih membutuhkan pemilik atau lingkungan lain tercatat di [laporan QA](docs/release/LOCAL_QA.md).

### Dokumentasi GitHub

Sesudah QA, ambil tangkapan Chromium untuk setiap tampilan unik, bedakan profil publik dan simulasi, lalu periksa teks gambar dan tautan relatif dari README. Rute pengalihan memakai gambar tujuan. Jaga laporan lama sebagai rekaman bertanggal dan hubungkan melalui indeks agar hasil historis tidak terbaca sebagai sertifikasi saat ini.

| Keputusan pemilik | Diperlukan sebelum | Jika belum tersedia |
|---|---|---|
| Konfirmasi data cabang, kontak dan tautan peta | Rilis informasi publik | Tetap gunakan data terdokumentasi untuk review lokal, tahan klaim baru |
| Izin foto, daftar menu, variasi harga dan pihak yang berhak menerbitkan | Publikasi F3 | Tampilkan status kosong dan rute |
| Kebijakan privasi, syarat layanan, masa simpan, persetujuan pesan, hak tiap peran | Aktivasi akun, operasi dan komunikasi terkait | Tahan alur pengumpulan data baru dan pengiriman eksternal |
| Cabang pilot, jam penerimaan pesanan, metode bayar, penanganan sengketa dan pembatalan | Aktivasi F5–F6 | Tetap baca saja untuk publik |
| Anggaran, domain, target beban, pemilik insiden, batas pemulihan dan persetujuan SHA | Promosi F7 | Tetap NO-GO |

Setiap PR menyebut ID temuan, skenario penerimaan, dependensi, perubahan data, cara membatalkan serta bukti pengujian. Usulan tambahan seperti pencarian lintas cabang atau perbandingan ketersediaan baru diprioritaskan bila riset menunjukkan pengunjung memerlukannya dan kedua katalog terverifikasi.

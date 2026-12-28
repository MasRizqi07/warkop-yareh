# Menjalankan Warkop Ya'reh secara lokal

[Indeks](README.md) · [Hasil QA](release/LOCAL_QA.md) · [Galeri](screenshots/README.md) · [CI](../.github/workflows/ci.yml)

Gunakan terminal PowerShell 7 dari akar repositori, Node.js sesuai [versi proyek](../.node-version), pnpm 9.0.0 dan Docker dengan Linux containers. Tutup server Next dan API manual sebelum Playwright berjalan. Pakai checkout tanpa berkas lingkungan produksi.

## 1. Siapkan dependensi

```powershell
node --version
pnpm --version
docker version
pnpm install --frozen-lockfile
pnpm --filter @warkop-yareh/database run db:generate
pnpm exec playwright install chromium webkit
```

Untuk melihat beranda saja, ikuti [langkah singkat](../README.md#menjalankan-proyek). Untuk pengujian penuh, lanjutkan di sesi terminal yang sama.

## 2. Buat layanan sekali pakai

> [!CAUTION]
> Server browser dan tes integrasi menulis serta membersihkan data. Pakai database kosong khusus tes. Jangan gunakan URL development yang berisi data penting. Contoh ini hanya membuka port di loopback.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$id = [guid]::NewGuid().ToString('N').Substring(0,8)
$env:POSTGRES_PASSWORD = [guid]::NewGuid().ToString('N')
$env:REDIS_URL = 'redis://127.0.0.1:56382'
$env:DATABASE_URL = "postgresql://ci:$($env:POSTGRES_PASSWORD)@127.0.0.1:55482/warkop_audit"
docker run --rm -d --name "wy-db-$id" -p 127.0.0.1:55482:5432 -e POSTGRES_USER=ci -e POSTGRES_PASSWORD -e POSTGRES_DB=warkop_audit --health-cmd "pg_isready -U ci -d warkop_audit" --health-interval 2s --health-retries 20 postgres:16
docker run --rm -d --name "wy-cache-$id" -p 127.0.0.1:56382:6379 redis:7-alpine
docker exec "wy-cache-$id" redis-cli ping
for ($i=0; $i -lt 45; $i++) {
  if ((docker inspect "wy-db-$id" --format '{{.State.Health.Status}}') -eq 'healthy') { break }
  Start-Sleep 1
}
if ($i -eq 45) { throw 'PostgreSQL belum siap' }
node scripts/validate-database-target.mjs integration
pnpm --filter @warkop-yareh/database run db:migrate:deploy
```

Jika port terpakai, ubah port host di argumen Docker dan URL yang sesuai. Pertahankan nama database `warkop_audit`. Bila salah satu perintah berhenti, periksa hasilnya sebelum melanjutkan.

## 3. Periksa kontrak dan penyimpanan

```powershell
pnpm audit:scope
pnpm audit:reality
pnpm test:contracts
pnpm test:docs
pnpm exec turbo run typecheck --force --concurrency=1
pnpm exec turbo run lint --force --concurrency=1 -- --max-warnings=0
pnpm exec turbo run test --force --concurrency=1
pnpm --filter @warkop-yareh/api run test:e2e
```

Turbo menjalankan pengujian persistensi API. Jalankan `pnpm --filter @warkop-yareh/api run test:persistence` untuk mengulang checkout dan operasi saja. Tunggu sampai selesai sebelum menjalankan tes browser. Dua proses yang memakai data sama bisa mengubah stok atau menutup shift yang sedang diuji.

## 4. Uji dua profil

[Pengatur profil](../scripts/profile.mjs) memasang flag sebelum kompilasi. Kedua profil memakai direktori hasil build yang sama. Jalankan berurutan dan akhiri dengan profil publik. Jangan unggah hasil build fixture.

| Profil | Yang dijalankan Playwright | Data |
|---|---|---|
| `fixture` | Web 3006, portal 3007 dan API 4006 | PostgreSQL dan Redis lokal. Data sintetis, transport email dan pembayaran uji. |
| `public` | Web 3006 | Enam kemampuan dimatikan. Tes mencegat permintaan API untuk skenario cabang, data kosong dan kesalahan. |

```powershell
node scripts/profile.mjs fixture unit
node scripts/profile.mjs fixture build
node scripts/profile.mjs fixture test
node scripts/profile.mjs public unit
node scripts/profile.mjs public build
node scripts/profile.mjs public test
```

Tambahkan `webkit` atau `chromium` setelah `test` untuk satu mesin. [Konfigurasi Playwright](../playwright.config.ts) memulai ulang server antar mesin. Jika gagal, lihat nama skenario dan jejak di `test-results` sebelum mengulang. Jangan unggah jejak sesi privat.

### Memperbarui gambar GitHub

Atur `$env:CAPTURE_DOCS = '1'` sebelum langkah 4. Jalankan kedua profil termasuk Chromium. Setelah selesai, jalankan perintah ini.

```powershell
Remove-Item Env:CAPTURE_DOCS -ErrorAction SilentlyContinue
pnpm test:docs
git status --short -- docs/screenshots
```

Buka [galeri](screenshots/README.md). Periksa keterbacaan, data uji, tepi layar, navigasi dan teks alternatif. Pastikan tidak ada token, alamat pribadi, nomor pelanggan atau halaman penyedia. Pemeriksa otomatis memeriksa jalur lokal, kapitalisasi, tautan gambar, header PNG dan ukuran. Periksa isi gambar secara visual.

## Pratinjau situs dengan API Docker

Untuk melihat data cabang melalui API asli, mulai dengan layanan kosong dari langkah 2 di terminal terpisah. Jangan gunakan database yang sudah diisi transaksi simulasi. Periksa apakah port 3006 dan 4006 tersedia. Hentikan Playwright sebelum menjalankan pratinjau.

```powershell
$env:NODE_ENV = 'production'
$env:SEED_BOOTSTRAP_STAFF = 'false'
node scripts/validate-database-target.mjs integration
pnpm --filter @warkop-yareh/database run db:seed
Remove-Item Env:NODE_ENV, Env:SEED_BOOTSTRAP_STAFF
node scripts/profile.mjs public build
docker build -t wy-api:local -f apps/api/Dockerfile .
docker network create "wy-$id"
docker network connect "wy-$id" "wy-db-$id"
docker network connect "wy-$id" "wy-cache-$id"
$dbHost = $env:DATABASE_URL
$redisHost = $env:REDIS_URL
try {
  $env:DATABASE_URL = "postgresql://ci:$($env:POSTGRES_PASSWORD)@wy-db-${id}:5432/warkop_audit"
  $env:REDIS_URL = "redis://wy-cache-${id}:6379"
  $env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
  $env:JWT_REFRESH_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
  docker run --rm -d --name "wy-api-$id" --network "wy-$id" -p 127.0.0.1:4006:4000 -e NODE_ENV=test -e DATABASE_URL -e REDIS_URL -e JWT_SECRET -e JWT_REFRESH_SECRET -e PUBLIC_ORDERING=false -e ONLINE_PAYMENT=false -e TABLE_ORDERING=false -e QR_ORDERING=false -e OPERATIONS=false -e ANALYTICS=false -e MIDTRANS_IS_PRODUCTION=false -e FRONTEND_URL=http://127.0.0.1:3006 -e ADMIN_URL=http://127.0.0.1:3007 wy-api:local
} finally {
  $env:DATABASE_URL = $dbHost
  $env:REDIS_URL = $redisHost
  Remove-Item Env:JWT_SECRET, Env:JWT_REFRESH_SECRET
}
$env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:4006/api/v1'
$env:NEXT_PUBLIC_WS_URL = 'http://127.0.0.1:4006'
pnpm --filter @warkop-yareh/web exec next start --hostname 127.0.0.1 --port 3006
```

Buka [status API](http://127.0.0.1:4006/health) dan [situs lokal](http://127.0.0.1:3006). Harapannya dua cabang, katalog kosong dan tidak ada akun staf bawaan. Mode test dipakai di API lokal. Kunci penyedia tidak diperlukan.

Tekan Ctrl+C untuk menghentikan web. Dengan API Docker tetap aktif, uji perpindahan cabang dan galeri tanpa mencegat permintaan API. Playwright akan memulai dan menghentikan server web sementara.

```powershell
$env:E2E_PUBLIC_API = '1'
$env:E2E_PROFILE = 'public'
try {
  pnpm exec playwright test -g "Docker preview"
} finally {
  Remove-Item Env:E2E_PUBLIC_API, Env:E2E_PROFILE
}
```

Sesudah pengujian pratinjau, jalankan `docker stop "wy-api-$id"` sebelum langkah 5 dan `docker network rm "wy-$id"` sesudahnya.

## 5. Tutup layanan uji

Perintah berikut hanya untuk dua container yang dibuat di langkah 2. Penutupan menghapus data sementaranya.

```powershell
docker stop "wy-db-$id" "wy-cache-$id"
Remove-Item Env:POSTGRES_PASSWORD, Env:DATABASE_URL, Env:REDIS_URL
```

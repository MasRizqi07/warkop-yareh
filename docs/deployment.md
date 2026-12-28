# Prosedur rilis Warkop Ya'reh

[Indeks](README.md) · [Hasil lokal](release/LOCAL_QA.md) · [CI](../.github/workflows/ci.yml) · [CD](../.github/workflows/cd.yml) · [Migrasi](release/PRODUCTION_MIGRATION_RUNBOOK.md)

> [!IMPORTANT]
> Rilis dilakukan manual melalui GitHub Actions. Pengujian lokal tidak memberikan persetujuan produksi. Biarkan transaksi publik mati sampai [data dan kesiapan cabang](phase-completion/OWNER_DATA_CHECKLIST.md) disetujui.

## Memilih versi

1. Catat SHA lengkap kandidat di `main`. Pastikan hasil terakhir CI untuk kejadian `push` pada SHA tersebut sukses. Periksa bukti browser, hasil migrasi database sementara dan pemeriksaan image API.
2. Cocokkan versi skema dengan kode yang masih aktif selama pergantian versi. Catat pemilik keputusan, waktu, backup, hasil uji pemulihan dan versi sebelumnya.
3. Gunakan `workflow_dispatch` pada cabang `main`. Isi `commit_sha` dengan SHA terpilih. Pilih `staging` dahulu. Target `all` meliputi api, admin dan web. Migrasi punya target tersendiri.
4. Rekam URL per layanan, hasil pemeriksaan identitas dan hasil tiap pekerjaan. Pekerjaan terlewat atau gagal menggagalkan `release-result`. Periksa juga apakah ada layanan lain yang telanjur berpindah versi.

## Konfigurasi GitHub Environment

| Target | Variabel dan rahasia yang dibaca workflow |
|---|---|
| Migrasi | `DATABASE_URL`, `EXPECTED_DATABASE_HOST`, `EXPECTED_DATABASE_NAME`, `PRODUCTION_MIGRATION_ENABLED` |
| API Railway | `RAILWAY_TOKEN`, `RAILWAY_SERVICE_ID_API_STAGING` atau `RAILWAY_SERVICE_ID_API_PROD`, `API_ORIGIN` |
| Web dan admin Vercel | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_WEB` dan `VERCEL_PROJECT_ID_ADMIN` |
| Verifikasi | `PUBLIC_WEB_ORIGIN`, `PUBLIC_ADMIN_ORIGIN` dan bila diperlukan `VERCEL_AUTOMATION_BYPASS_SECRET` |

Pisahkan rahasia tiap lingkungan. Periksa [konfigurasi runtime API](../apps/api/src/config/environment.validation.ts), origin CORS, cookie lintas aplikasi, CSP, flag publik saat build dan flag API saat proses dimulai. Jangan simpan nilai rahasia di tangkapan layar atau tiket.

## Persetujuan dan pemulihan

- Untuk migrasi gunakan target `database-migration`. Periksa [validator database](../scripts/validate-database-target.mjs) dan runbook lebih dahulu. Konfirmasi production khusus migrasi adalah `MIGRATE_PRODUCTION`.
- Untuk aplikasi pastikan staging lolos uji rute, sesi, hak akses dan data kedua cabang. Periksa [identitas deployment](../scripts/verify-deployment.mjs) dan domain akhir secara terpisah. Konfirmasi production aplikasi adalah `DEPLOY-PROD`.
- Bila identitas berbeda, layanan tidak siap atau status pesanan meragukan, hentikan promosi. Matikan kemampuan terkait di server, bangun ulang frontend dengan flag yang sama dan arahkan layanan ke versi sehat yang kompatibel dengan skema. Rekonsiliasi pesanan, pembayaran dan stok sebelum dibuka kembali.
- Untuk masalah data, simpan bukti dan libatkan pemilik database. Gunakan rencana pemulihan yang sudah diuji. Jangan menjalankan reset atau seed pengujian di lingkungan bersama.

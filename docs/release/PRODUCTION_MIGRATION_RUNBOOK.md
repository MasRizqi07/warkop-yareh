# Migrasi database production

[Alur deployment](../deployment.md) · [Workflow CD](../../.github/workflows/cd.yml) · [Validator target](../../scripts/validate-database-target.mjs)

> [!CAUTION]
> Migrasi production terkunci secara default. Keberhasilan pengujian lokal pada `warkop_audit` hanya membuktikan eksekusi terhadap basis data sementara.

## Sebelum membuka jendela migrasi

- [ ] Catat SHA lengkap di `main`, persetujuan peninjau, hasil CI untuk SHA tersebut dan lingkungan GitHub dengan peninjau wajib.
- [ ] Bandingkan migrasi tertunda dengan skema aktif. Verifikasi kompatibilitas versi API sebelum dan sesudah migrasi.
- [ ] Cocokkan `EXPECTED_DATABASE_HOST` dan `EXPECTED_DATABASE_NAME` dengan sasaran yang disetujui. Simpan `DATABASE_URL` di rahasia environment. Jangan cetak nilainya.
- [ ] Catat pemilik pemulihan, waktu backup terakhir, hasil latihan restore dan batas kehilangan data yang disetujui. Simpan detail sensitif di tempat terbatas.
- [ ] Tunda penulisan yang berpotensi konflik. Tetapkan kapan harus membatalkan perubahan dan siapa yang berwenang membuka kembali akses.

## Eksekusi yang disetujui

1. Aktifkan `PRODUCTION_MIGRATION_ENABLED=true` hanya selama jendela yang disetujui.
2. Di GitHub Actions pilih workflow **CD**, cabang `main`, target `production`, layanan `database-migration`, nilai `commit_sha` yang sama dengan SHA kandidat dan konfirmasi `MIGRATE_PRODUCTION`.
3. Periksa hasil preflight dan persetujuan environment. Workflow memeriksa target dan menjalankan `prisma migrate deploy`. Pantau hingga pekerjaan akhir selesai.
4. Kembalikan `PRODUCTION_MIGRATION_ENABLED` ke `false` setelah eksekusi, termasuk bila gagal. Simpan tautan run, status migrasi dan penanggung jawab.
5. Verifikasi riwayat migrasi, status kesiapan API, pemisahan data cabang dan pembacaan data lama sebelum membuka penulisan.

## Bila eksekusi terhenti

Tahan promosi aplikasi dan penulisan terkait. Periksa migrasi mana yang berhasil, status skema serta log tanpa rahasia. Hindari pengulangan otomatis dan reset. Koordinasikan perbaikan maju atau pemulihan ke target terpisah dengan penanggung jawab database. Rekonsiliasi transaksi baru sebelum memindahkan lalu lintas.

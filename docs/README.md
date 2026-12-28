# Peta dokumentasi Warkop Ya'reh

[README proyek](../README.md) · [Galeri pengunjung dan pelanggan](screenshots/README.md) · [Galeri staf](screenshots/admin/README.md)

| Kalau ingin… | Mulai dari sini |
|---|---|
| Meninjau arah tampilan pengunjung | [Rencana desain, sumber foto dan keputusan per cabang](REDESIGN.md) |
| Meninjau implementasi | [Rencana F0 sampai F7](../IMPLEMENTATION_PLAN.md) dan [hasil pengujian lokal](release/LOCAL_QA.md) |
| Menjalankan proyek | [Panduan Docker, pnpm dan Playwright](DEVELOPMENT_GUIDE.md) |
| Mengubah informasi cabang | [Fakta bisnis](business/BUSINESS_TRUTH.md) dan [bukti yang masih dibutuhkan](phase-completion/OWNER_DATA_CHECKLIST.md) |
| Mendesain halaman | [Identitas dan palet](../DESIGN.md), [panduan komponen](DESIGN_SYSTEM.md) dan [contoh antarmuka](screenshots/README.md) |
| Menelusuri perilaku | [Situs](../apps/web/README.md), [portal staf](../apps/admin/README.md) atau [API](../apps/api/README.md) |
| Mempersiapkan kandidat rilis | [Prosedur deployment](deployment.md) dan [runbook migrasi](release/PRODUCTION_MIGRATION_RUNBOOK.md) |

## Cara membaca arsip

Tanggal, SHA dan status pengujian dalam laporan lama hanya berlaku untuk pemeriksaan yang disebut di sana. Rancangan arsitektur menjelaskan pilihan desain. Cocokkan dengan kode sebelum menggunakannya sebagai panduan operasi. Untuk membedakan simulasi dengan informasi cabang, ikuti sumber pada bagian bisnis.

## Direktori dokumen

<details>
<summary>Validasi dan keputusan rilis (5)</summary>

- [Admin review matrix](release/ADMIN_REVIEW_MATRIX.md)
- [Local QA](release/LOCAL_QA.md)
- [Production migration runbook](release/PRODUCTION_MIGRATION_RUNBOOK.md)
- [Scope integrity remediation](release/SCOPE_INTEGRITY_REMEDIATION.md)
- [Session analysis report](release/session_analysis_report.md)

</details>

<details>
<summary>Rujukan bisnis (8)</summary>

- [Branches](business/BRANCHES.md)
- [Business truth](business/BUSINESS_TRUTH.md)
- [Changelog](business/CHANGELOG.md)
- [Data confidence](business/DATA_CONFIDENCE.md)
- [Facilities](business/FACILITIES.md)
- [Menu](business/MENU.md)
- [Reviews research](business/REVIEWS_RESEARCH.md)
- [Sources](business/SOURCES.md)

</details>

<details>
<summary>Bahan verifikasi pemilik (2)</summary>

- [Evidence registry](evidence/EVIDENCE_REGISTRY.md)
- [Menu transcription draft](evidence/MENU_TRANSCRIPTION_DRAFT.md)

</details>

<details>
<summary>Akses staf dan persetujuan data (4)</summary>

- [Admin route matrix](phase-completion/ADMIN_ROUTE_MATRIX.md)
- [Dead code decision](phase-completion/DEAD_CODE_DECISION.md)
- [Doc reconciliation](phase-completion/DOC_RECONCILIATION.md)
- [Owner data checklist](phase-completion/OWNER_DATA_CHECKLIST.md)

</details>

<details>
<summary>Catatan keputusan arsitektur (2)</summary>

- [0001 record architecture decisions](adr/0001-record-architecture-decisions.md)
- [0002 multi tenant row level security](adr/0002-multi-tenant-row-level-security.md)

</details>

<details>
<summary>Rancangan API (1)</summary>

- [API design](api/api_design.md)

</details>

<details>
<summary>Kajian arsitektur (14)</summary>

- [Domain architecture](architecture/domain_architecture.md)
- [Enterprise architecture](architecture/enterprise_architecture.md)
- [Enterprise audit](architecture/enterprise_audit.md)
- [ERD](architecture/erd.md)
- [Event driven design](architecture/event_driven_design.md)
- [Frontend architecture](architecture/frontend_architecture.md)
- [Monitoring architecture](architecture/monitoring_architecture.md)
- [Overview](architecture/overview.md)
- [Product architecture](architecture/product_architecture.md)
- [Production readiness](architecture/production_readiness.md)
- [Scalability strategy](architecture/scalability_strategy.md)
- [Security architecture](architecture/security_architecture.md)
- [System architecture](architecture/system_architecture.md)
- [Testing strategy](architecture/testing_strategy.md)

</details>

<details>
<summary>Riwayat kesiapan produksi (11)</summary>

- [00 executive summary](production-readiness/00_EXECUTIVE_SUMMARY.md)
- [01 runtime inventory](production-readiness/01_RUNTIME_INVENTORY.md)
- [02 route validation matrix](production-readiness/02_ROUTE_VALIDATION_MATRIX.md)
- [03 business truth runtime audit](production-readiness/03_BUSINESS_TRUTH_RUNTIME_AUDIT.md)
- [04 SEO local discovery](production-readiness/04_SEO_LOCAL_DISCOVERY.md)
- [05 accessibility audit](production-readiness/05_ACCESSIBILITY_AUDIT.md)
- [06 performance audit](production-readiness/06_PERFORMANCE_AUDIT.md)
- [07 security review](production-readiness/07_SECURITY_REVIEW.md)
- [08 observability](production-readiness/08_OBSERVABILITY.md)
- [09 deployment validation](production-readiness/09_DEPLOYMENT_VALIDATION.md)
- [10 final production readiness report](production-readiness/10_FINAL_PRODUCTION_READINESS_REPORT.md)

</details>

<details>
<summary>Riwayat penataan ulang data dan rute (12)</summary>

- [00 baseline audit](reality-rebuild/00_BASELINE_AUDIT.md)
- [01 contamination matrix](reality-rebuild/01_CONTAMINATION_MATRIX.md)
- [02 database reset plan](reality-rebuild/02_DATABASE_RESET_PLAN.md)
- [03 route reset plan](reality-rebuild/03_ROUTE_RESET_PLAN.md)
- [04 implementation plan](reality-rebuild/04_IMPLEMENTATION_PLAN.md)
- [05 test baseline](reality-rebuild/05_TEST_BASELINE.md)
- [06 domain status](reality-rebuild/06_DOMAIN_STATUS.md)
- [07 route transition matrix](reality-rebuild/07_ROUTE_TRANSITION_MATRIX.md)
- [08 AUTH migration design](reality-rebuild/08_AUTH_MIGRATION_DESIGN.md)
- [09 seed safety](reality-rebuild/09_SEED_SAFETY.md)
- [10 implementation diff audit](reality-rebuild/10_IMPLEMENTATION_DIFF_AUDIT.md)
- [11 remote verification](reality-rebuild/11_REMOTE_VERIFICATION.md)

</details>

<details>
<summary>Riwayat produk versi 3 (11)</summary>

- [00 repository baseline](product-v3/00_REPOSITORY_BASELINE.md)
- [01 domain matrix](product-v3/01_DOMAIN_MATRIX.md)
- [02 schema decommission plan](product-v3/02_SCHEMA_DECOMMISSION_PLAN.md)
- [03 public product audit](product-v3/03_PUBLIC_PRODUCT_AUDIT.md)
- [04 menu architecture](product-v3/04_MENU_ARCHITECTURE.md)
- [05 feature flag matrix](product-v3/05_FEATURE_FLAG_MATRIX.md)
- [06 SEO and discovery](product-v3/06_SEO_AND_DISCOVERY.md)
- [07 security review](product-v3/07_SECURITY_REVIEW.md)
- [08 accessibility report](product-v3/08_ACCESSIBILITY_REPORT.md)
- [09 test evidence](product-v3/09_TEST_EVIDENCE.md)
- [10 final implementation report](product-v3/10_FINAL_IMPLEMENTATION_REPORT.md)

</details>

<details>
<summary>Riwayat fase 9 (4)</summary>

- [AI feature decision](phase9/AI_FEATURE_DECISION.md)
- [Functional audit matrix](phase9/FUNCTIONAL_AUDIT_MATRIX.md)
- [Phase0 command evidence](phase9/PHASE0_COMMAND_EVIDENCE.md)
- [Phase1 4 evidence](phase9/PHASE1_4_EVIDENCE.md)

</details>

<details>
<summary>Riwayat fase 6 (3)</summary>

- [Phase 0](phase6-remediation/PHASE_0.md)
- [Roadmap audit](phase6-remediation/ROADMAP_AUDIT.md)
- [UI reconciliation](phase6-remediation/UI_RECONCILIATION.md)

</details>

<details>
<summary>Riwayat pemulihan rilis (1)</summary>

- [Release decision](release-recovery/RELEASE_DECISION.md)

</details>

<details>
<summary>Galeri layar (2)</summary>

- [docs/screenshots/README.md](screenshots/README.md)
- [docs/screenshots/admin/README.md](screenshots/admin/README.md)

</details>

<details>
<summary>Panduan utama, aplikasi dan berkas pendukung (27)</summary>

- [.github/pull_request_template.md](../.github/pull_request_template.md)
- [AGENTS.md](../AGENTS.md)
- [CLAUDE.md](../CLAUDE.md)
- [DESIGN.md](../DESIGN.md)
- [Design/obsidian_artisan_roast/DESIGN.md](../Design/obsidian_artisan_roast/DESIGN.md)
- [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md)
- [PRD.md](../PRD.md)
- [README.md](../README.md)
- [apps/admin/AGENTS.md](../apps/admin/AGENTS.md)
- [apps/admin/CLAUDE.md](../apps/admin/CLAUDE.md)
- [apps/admin/README.md](../apps/admin/README.md)
- [apps/api/README.md](../apps/api/README.md)
- [apps/web/AGENTS.md](../apps/web/AGENTS.md)
- [apps/web/CLAUDE.md](../apps/web/CLAUDE.md)
- [apps/web/README.md](../apps/web/README.md)
- [docs/CHANGE_VERIFICATION.md](CHANGE_VERIFICATION.md)
- [docs/DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- [docs/DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md)
- [docs/ENTERPRISE_ARCHITECTURE.md](ENTERPRISE_ARCHITECTURE.md)
- [docs/PHASE_2_6_EXECUTION.md](PHASE_2_6_EXECUTION.md)
- [docs/PRD.md](PRD.md)
- [docs/ROADMAP.md](ROADMAP.md)
- [docs/TECH_STACK.md](TECH_STACK.md)
- [docs/deployment.md](deployment.md)
- [infra/terraform/README.md](../infra/terraform/README.md)
- [project_audit.md](../project_audit.md)
- [project_report.md](../project_report.md)

</details>

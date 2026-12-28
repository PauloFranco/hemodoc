# Apostilando Crawler (`tools/apostilando-crawler/`)

Pure **Blood `0.0.25`** (MIT) CLI tool for ingesting official Brazilian *concurso público* exam booklets (*Cadernos de Provas*) and *Gabaritos Definitivos* (BNB & BCB across Cebraspe, Cesgranrio, FGV, and FCC) into JSON packs strictly conforming to `database/seed_packs/pack.schema.json` (`origin: "oficial"`).

No code is copied from AGPL-3.0 `kllymx/firecrawl-blood`.

## Prerequisites (WSL2 / Linux x86-64)

1. **Blood `0.0.25`** installed user-locally (`~/.blood/bin/blood`):
   ```bash
   export PATH="$HOME/.blood/bin:$PATH"
   blood --version
   ```
2. **Clang 16+ & LLD** (required only for native `blood build` / native `blood test`; `blood check`, `blood lint`, and `blood test --engine vm` work without Clang):
   ```bash
   sudo apt update && sudo apt install -y clang lld
   ```
3. **MIT `sn41lz/bpdf`** (for real PDF-to-text extraction via `bpdf text <pdf-path>`):
   ```bash
   git clone https://github.com/sn41lz/bpdf.git /tmp/bpdf
   mkdir -p "$HOME/.local/bin"
   # Note: sn41lz/bpdf pins toolchain = "0.0.23" in package.blood; on Blood 0.0.25 use BLOOD_TOOLCHAIN=local
   cd /tmp/bpdf && BLOOD_TOOLCHAIN=local blood check && BLOOD_TOOLCHAIN=local blood build --release -o "$HOME/.local/bin/bpdf"
   ```
   *(Verified on WSL2 with `blood 0.0.25`, `clang 21.1.8`, and `lld 21.1.8`. Note that `sn41lz/bpdf` rejects owner-encrypted PDFs such as the legacy FCC 2006 BCB booklets. Pass any binary path with `--bpdf-bin <path>` or bypass PDF extraction completely with `--from-text`.)*

## Verification Commands

```bash
export PATH="$HOME/.blood/bin:$PATH"
cd tools/apostilando-crawler

blood check
blood lint
blood test                                         # native (clang + lld)
blood test --engine vm                             # VM (offline)
blood build --release -o /tmp/apostilando-crawler  # do NOT commit binary
```

## Usage

```bash
# List exams declared in manifest.json
/tmp/apostilando-crawler list --manifest manifest.json --organ all
/tmp/apostilando-crawler list --manifest manifest.json --organ bnb
/tmp/apostilando-crawler list --manifest manifest.json --exam bcb-2024-analista-ti

# Fetch public PDFs into inbox/ via HttpTransport.CurlCli (respects manual_download_required)
/tmp/apostilando-crawler fetch --manifest manifest.json --inbox-dir inbox

# Parse real PDFs using compiled sn41lz/bpdf and emit Apostilando packs
/tmp/apostilando-crawler parse \
  --manifest manifest.json \
  --inbox-dir inbox \
  --out-dir ../../database/seed_packs/oficial \
  --offline \
  --bpdf-bin "$HOME/.local/bin/bpdf"

# Parse a single exam with an explicit booklet override
/tmp/apostilando-crawler parse \
  --manifest manifest.json \
  --exam bnb-2014-analista-bancario \
  --inbox-dir inbox \
  --out-dir /tmp/oficial-out \
  --bpdf-bin "$HOME/.local/bin/bpdf" \
  --booklet "Tipo 1"

# End-to-end live fetch + parse + classify + validate + emit
/tmp/apostilando-crawler run \
  --manifest manifest.json \
  --inbox-dir inbox \
  --out-dir ../../database/seed_packs/oficial \
  --bpdf-bin "$HOME/.local/bin/bpdf"
```

### Exit Codes
- `0` — success
- `1` — fetch, parse, or schema validation error
- `2` — invalid CLI usage

## Importing Emitted Packs into Apostilando

Validate an emitted JSON pack with Laravel's dry-run importer before loading it into Firestore:

```bash
php artisan apostilando:import-pack database/seed_packs/oficial/bcb-2024-analista-ti.json --dry-run
```

Each emitted line prints pack telemetry:

```text
ok: bcb-2024-analista-ti -> .../bcb-2024-analista-ti.json (questions=120 annulled=7 canonical=59 fallback=61 topics=2 models=2)
```

## Live HTTP Transport (`HttpTransport.CurlCli`) & Taxonomy Classifier

- **`fetcher.blood` (`HttpTransport.CurlCli`):** When `--offline` is omitted, `fetch` and `run` run `curl -sS --proto =https,http --proto-redir =https,http --max-redirs 10 --max-filesize 33554432` via `std.sys.Process` **strictly after** `validate_url` and SSRF IP guard checks pass. `curl` is invoked *without* `-L` so every `30x` redirect hop is intercepted and re-validated in pure Blood, and downloaded bodies must pass `%PDF-` magic-header validation before writing to `inbox/`. This supports TLS 1.2 and TLS 1.3 Brazilian gov/banca portals cleanly with zero AGPL code and zero cookie/credential/CAPTCHA bypasses.
- **`HttpTransport.Unavailable`:** Used when `--offline` is passed and in unit tests, keeping all tests fully offline.
- **`classifier.blood`:** Maps every parsed question (by `organ`, `cargo`, `discipline`, and Portuguese keyword heuristics) onto canonical `topicId`/`questionModelId` IDs from `BnbCatalogSeedData.php` and `BcbCatalogSeedData.php` when a strong match exists, and emits organ-scoped fallback `topics` and `question_models` directly inside each pack so Firestore referential-integrity rules always pass. Also populates `exams[0].scoringSummary` and `exams[0].disciplinesSummary`.
- **`parser_cebraspe.blood` & `parser_mc5.blood`:** Support split-booklet Cebraspe exams (`bcb-2024-*`, `bnb-2022-*`, `bnb-2018-analista-sistemas`, `bcb-2013-*`), split-booklet Cesgranrio exams (`bcb-2010-analista-*`), combined-prova + split-gabarito exams (`bcb-2010-tecnico`), inline multi-option lines `(A) ... (B) ...`, bare `(E)` options with honest image/formula placeholders, line-reference glyph normalization (`(\ufffd.` → `(ℓ.`), concatenated Cebraspe gabarito runs, and `ÁREA 1..6` / multi-line `GABARITO 1\nVERDE` headers.

See [`docs/official-ingestion-report.md`](../../docs/official-ingestion-report.md) for the full 15-exam live ingestion audit report.

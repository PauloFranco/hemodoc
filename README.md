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
   cd /tmp/bpdf && blood build --release -o "$HOME/.local/bin/bpdf"
   ```
   *(You can pass any path with `--bpdf-bin <path>` or bypass PDF extraction completely with `--from-text`.)*

## Verification Commands

```bash
export PATH="$HOME/.blood/bin:$PATH"
cd tools/apostilando-crawler

blood check
blood lint
blood test --engine vm
blood build --release -o apostilando-crawler   # requires clang + lld
```

## Usage

```bash
# List exams declared in manifest.json
./apostilando-crawler list --manifest manifest.json --organ all
./apostilando-crawler list --manifest manifest.json --organ bnb
./apostilando-crawler list --manifest manifest.json --exam bcb-2024-analista-ti

# Fetch public PDFs into inbox/ (respects manual_download_required)
./apostilando-crawler fetch --manifest manifest.json --inbox-dir inbox --offline

# Parse already-extracted .txt files (offline, no bpdf required)
./apostilando-crawler parse \
  --manifest manifest.json \
  --exam bcb-2024-analista-ti \
  --inbox-dir inbox \
  --out-dir out \
  --from-text

# Parse real PDFs using compiled sn41lz/bpdf
./apostilando-crawler parse \
  --manifest manifest.json \
  --exam bnb-2014-analista-bancario \
  --inbox-dir inbox \
  --out-dir out \
  --bpdf-bin bpdf \
  --booklet "Tipo 1 – Branca"

# End-to-end offline fetch + parse + validate + emit
./apostilando-crawler run --manifest manifest.json --inbox-dir inbox --out-dir out --offline --from-text
```

### Exit Codes
- `0` — success
- `1` — fetch, parse, or schema validation error
- `2` — invalid CLI usage

## Importing Emitted Packs into Apostilando

Validate an emitted JSON pack with Laravel's dry-run importer before loading it into Firestore:

```bash
php artisan apostilando:import-pack tools/apostilando-crawler/out/bcb-2024-analista-ti.json --dry-run
```

## Wiring Live HTTP (`pkg/http`)

This package intentionally keeps `HttpTransport` as a clean service effect with **zero external dependencies** so `blood check` and `blood test --engine vm` succeed offline without native compilation.

> **Security caveat:** Blood's pre-alpha TLS stack (`pkg/tls` / `pkg/http.tls`) is **TLS 1.3-only and unaudited**. Only fetch publicly published, unauthenticated PDFs — never send cookies, credentials, or secrets. For TLS 1.2-only, archived, or anti-bot-gated portals (such as `bnb-2024-analista-bancario`), download PDFs manually in a browser into `inbox/` and run with `--offline`.

To link `anomalyco/blood`'s official `pkg/http` layer for native live fetching, add:

```blood
deps: [
    Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
]
grants: [
    Grant { via: ["http", "schedule"], caps: [.Clock] }
    Grant { via: ["http", "tls"], caps: [.Fs] }
    Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
]
```

and provide a `layer HttpTransport.Live: HttpTransport` wrapping `http.Client` around `fetcher.validate_url` / `fetcher.fetch_pdf_bytes` (preserving the SSRF guard, redirect cap `10`, max body `32 MiB`, and `%PDF-` magic-header validation).

# hemodoc

[![CI](https://github.com/PauloFranco/hemodoc/actions/workflows/ci.yml/badge.svg)](https://github.com/PauloFranco/hemodoc/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Blood](https://img.shields.io/badge/Blood-0.0.25-blue.svg)](https://blood-lang.org)

**hemodoc** is a domain-agnostic pure Blood `0.0.25` library and CLI for crawling public HTTP(S) sites, extracting PDF/text documents, and parsing pluggable structured assessments. It has **zero third-party Blood dependencies**, is licensed **MIT**, and is tested on both the **Blood VM and native** backends.

## Quickstart: Import as a Blood Library

The repository root package *is* the importable library (`name: "hemodoc"`, no `entry:`). External users add it directly — **no `--path` flag**:

```bash
blood pkg add github:PauloFranco/hemodoc@v0.1.0 --caps Fs,Process
```

In `package.blood`:

```blood
Dep {
    name: "hemodoc"
    source: .Git { url: "https://github.com/PauloFranco/hemodoc.git", tag: "v0.1.0" }
    caps: [.Fs, .Process]
}
```

Grant `.Fs` and `.Process` because live transports (`HttpTransport.CurlCli`) and the `bpdf` extractor (`PdfExtractor.BpdfCli`) spawn processes and read files. Offline tests can still provide `HttpTransport.Mock` / `PdfExtractor.Stub` without touching the network.

## Architecture & Modules

| Module | Role |
| --- | --- |
| `hemodoc.text` | UTF-8 helpers: slugs, Latin-1 folding, newline/control sanitizing |
| `hemodoc.json` | Minimal RFC 8259 writers and `std.json.Value` readers |
| `hemodoc.pdf` | `%PDF-` inspection and pluggable `PdfExtractor` |
| `hemodoc.doc` | Pages, noise stripping, headings, `extract_document` |
| `hemodoc.fetch` | Per-hop SSRF HTTP GET (`fetch_bytes`, `download_file`) |
| `hemodoc.crawl` | RFC 9309 `robots.txt`, HTML link discovery, BFS crawl |
| `hemodoc.export` | JSON / JSONL / Markdown for documents, crawls, and assessments |
| `hemodoc.manifest` | Generic batch job list (`parse_manifest`, `filter_jobs`) |
| `hemodoc.pipeline` | Offline-testable fetch → extract → parse batch runner |
| `hemodoc.structured.types` | `Assessment`, `ParseConfig`, `KeywordRule`, `NoiseConfig` |
| `hemodoc.structured.classifier` | Pluggable `ItemClassifier` |
| `hemodoc.structured.answer_key` | `KeyLayout.Auto` and explicit key layouts |
| `hemodoc.structured.true_false` | True/False booklet parser |
| `hemodoc.structured.multiple_choice` | Multiple-choice booklet parser |

### Service effects

| Service | Default / layers |
| --- | --- |
| `hemodoc.fetch.HttpTransport` | default `Unavailable`; `CurlCli` (live curl, no `-L`); `Mock(routes)` |
| `hemodoc.pdf.PdfExtractor` | `BpdfCli(bin_path)`; `PlainText`; `Stub(text)`; `MapStub(files)` |
| `hemodoc.structured.classifier.ItemClassifier` | default `Noop`; `KeywordRules(move rules, move default_category)` |

Wire them with `provide { ... } { ... }`. Library functions such as `crawl`, `extract_document`, and `classify_assessment` only *need* the service — they never pick a backend themselves.

## Library Examples

### Crawl with `HttpTransport.Mock` (offline)

```blood
let routes = Map.new<str, hemodoc.fetch.HttpResponse>()
routes.insert("https://example.com/robots.txt", hemodoc.fetch.HttpResponse {
    status: 200
    content_type: "text/plain"
    location: ""
    body: std.bytes.of_str("User-agent: *\nDisallow:\n")
})
routes.insert("https://example.com/", hemodoc.fetch.HttpResponse {
    status: 200
    content_type: "text/html; charset=utf-8"
    location: ""
    body: std.bytes.of_str("<a href=\"/files/guide.pdf\">Guide</a>")
})
let cfg = hemodoc.crawl.default_crawl_config()
provide { hemodoc.fetch.HttpTransport.Mock(routes) } {
    let result = hemodoc.crawl.crawl("https://example.com/", cfg)?
    let json = hemodoc.export.encode_crawl_result_json(result)
}
```

### Crawl with `HttpTransport.CurlCli` (live)

```blood
provide { hemodoc.fetch.HttpTransport.CurlCli } {
    let cfg = hemodoc.fetch.default_fetch_config()
    let resp = hemodoc.fetch.fetch_bytes("https://example.com/doc.pdf", cfg)?
    let pdfs = hemodoc.crawl.crawl("https://example.com/", hemodoc.crawl.default_crawl_config())?
}
```

`CurlCli` needs `{ std.sys.Fs, std.sys.Process }`. Blood's own TLS stack is **pre-alpha, TLS 1.3-only, and unaudited**; `CurlCli` is the supported path for public TLS 1.2/1.3 downloads.

### Extract documents

```blood
// Live PDFs via MIT sn41lz/bpdf (`bpdf text <path>` after %PDF- magic).
provide { hemodoc.pdf.PdfExtractor.BpdfCli("bpdf") } {
    let doc = hemodoc.doc.extract_document("report.pdf", hemodoc.doc.default_noise_rules())?
    let md = hemodoc.export.encode_document_markdown(doc)
}

// Pre-extracted .txt (CLI --from-text / VM tests).
provide { hemodoc.pdf.PdfExtractor.PlainText } {
    let doc = hemodoc.doc.extract_document("report.txt", hemodoc.doc.default_noise_rules())?
}

// In-memory stub: same text for every path (form-feed `\f` splits pages).
provide { hemodoc.pdf.PdfExtractor.Stub("# Title\nPage one\fPage two") } {
    let doc = hemodoc.doc.extract_document("virtual.pdf", hemodoc.doc.default_noise_rules())?
    let json = hemodoc.export.encode_document_json(doc)
}
```

`BpdfCli` and `PlainText` need filesystem (and `BpdfCli` also `Process`). `inspect_pdf_bytes` is pure and only needs the file bytes.

### Parse and classify a structured assessment

```blood
let cfg = hemodoc.structured.types.default_tf_config("sample-quiz")
let key = hemodoc.structured.answer_key.parse_answer_key(
    "Item 1 2\nKey T F\n",
    hemodoc.structured.answer_key.KeyLayout.Auto,
    "",
    cfg.option_keys,
    cfg.void_tokens
)
let parsed = hemodoc.structured.true_false.parse_true_false(booklet_text, .Some(key), cfg)
let rules: Vec<hemodoc.structured.types.KeywordRule> = [
    hemodoc.structured.types.KeywordRule {
        category: "Networking"
        subcategory: "Protocols"
        keywords: ["firewall", "tcp"]
        tags: ["net"]
        weight: 2
    }
]
provide { hemodoc.structured.classifier.ItemClassifier.KeywordRules(rules, "General") } {
    let classified = hemodoc.structured.classifier.classify_assessment(parsed)
    let jsonl = hemodoc.export.encode_assessment_jsonl(classified)
}
```

Portuguese true/false uses `portuguese_tf_config` (`C`/`Certo`, `E`/`Errado`). Five-option multiple choice uses `default_mc_config` plus `parse_multiple_choice`.

## CLI Reference

Build the CLI from this workspace:

```bash
blood build hemodoc_cli.main --release
```

Exit codes: **`0`** success, **`1`** runtime error (fetch, extract, parse, I/O), **`2`** usage error.

```text
hemodoc --version | -V | version
    Prints: hemodoc 0.1.0

hemodoc --help | -h | help
    Prints usage for all six subcommands.

hemodoc inspect <file.pdf> [--format json|text]
    Reads bytes, runs hemodoc.pdf.inspect_pdf_bytes, prints encode_pdf_info_json
    or a text summary. Default --format: text.

hemodoc extract <file> [--format md|json|text] [--out <path>]
                 [--from-text] [--bpdf-bin <path>]
    PlainText when --from-text, else BpdfCli (default binary "bpdf").
    md → encode_document_markdown (default)
    json → encode_document_json
    text → Document.full_text
    Writes --out atomically, otherwise stdout.

hemodoc fetch <url> --out <path> [--require-pdf] [--overwrite] [--max-bytes N]
    HttpTransport.CurlCli + download_file. Prints downloaded: or skipped existing:.

hemodoc crawl <url> [--max-depth N] [--max-pages N] [--same-host|--any-host]
                 [--path-prefix <p>] [--pdf-only] [--no-robots]
                 [--download-dir <dir>] [--format json|text]
    hemodoc.crawl.crawl under CurlCli. Optional --download-dir fetches each
    discovered PDF. Default --format: json (encode_crawl_result_json).

hemodoc parse --profile <document|true_false|multiple_choice> --input <path>
              [--supplemental <path>] [--answer-key <path>]
              [--supplemental-key <path>] [--booklet <label>]
              [--split-offset N] [--lang en|pt]
              [--format json|jsonl|md] [--out <path>]
              [--from-text] [--bpdf-bin <path>]
    document: json or md (jsonl is a usage error).
    true_false / multiple_choice: portuguese_tf_config when --lang pt,
    else default_tf_config / default_mc_config; KeyLayout.Auto for keys;
    ItemClassifier.Noop. Warnings go to stderr.

hemodoc run --manifest <path> [--job <id>] [--profile <p>]
            [--inbox-dir <dir>] [--out-dir <dir>]
            [--format json|jsonl|md] [--offline] [--from-text]
            [--bpdf-bin <path>]
    parse_manifest + filter_jobs + fetch_job_files + pipeline.run_job.
    --offline uses HttpTransport.Unavailable (local inbox only).
    Writes <out-dir>/<job.id>.<ext>.
```

Fixture smoke (no network):

```bash
hemodoc --version
hemodoc --help
hemodoc extract fixtures/sample-report.txt --from-text --format md
hemodoc parse --profile true_false --input fixtures/sample-tf-quiz.txt \
    --answer-key fixtures/sample-tf-key.txt --from-text --format json
hemodoc parse --profile multiple_choice --input fixtures/sample-mc-quiz.txt \
    --answer-key fixtures/sample-mc-key.txt --booklet "BOOKLET 1" \
    --from-text --format jsonl
hemodoc run --manifest fixtures/sample-manifest.json --inbox-dir fixtures \
    --out-dir /tmp/hemodoc-out --from-text --offline --format json
```

## PDF Extraction Backend (`sn41lz/bpdf`)

Blood's built-in `pkg/pdf` is a PDF 1.4–1.7 lexer aimed at split/merge and raw object access. Its text extractor is **ASCII single-byte only** and returns `Error.Unsupported` on Type0, Type3, embedded, or `/ToUnicode` fonts — the encodings used by most published booklets.

hemodoc therefore shells out to MIT [`sn41lz/bpdf`](https://github.com/sn41lz/bpdf) (`bpdf text <path>`) after checking `%PDF-` magic:

```bash
git clone https://github.com/sn41lz/bpdf.git /tmp/bpdf
mkdir -p "$HOME/.local/bin"
# sn41lz/bpdf may pin an older toolchain; override when building on 0.0.25:
cd /tmp/bpdf && BLOOD_TOOLCHAIN=local blood check \
    && BLOOD_TOOLCHAIN=local blood build --release -o "$HOME/.local/bin/bpdf"
```

Pass any binary with `--bpdf-bin <path>`. Skip PDF extraction entirely with `--from-text` (read `.txt`) or `--offline` (require files already in the inbox). Encrypted owner/user PDFs and scanned image-only PDFs are out of scope: `inspect` will flag `/Encrypt`, and `bpdf` cannot OCR a raster page.

## Examples

Keep domain-specific JSON *outside* the core library. hemodoc exports generic `Assessment` / `Document` values; applications map them to their own schema.

- [`examples/basic_consumer`](examples/basic_consumer) — import `hemodoc` as a path dependency, mock-crawl PDF links, stub-extract a multi-page document, parse a true/false booklet, classify with `ItemClassifier.KeywordRules`, and emit JSONL.
- [`examples/concurso_adapter`](examples/concurso_adapter) — a generic Brazilian *concurso público* adapter (`Concurso Exemplo` / `Órgão Público` / `Banca Exemplo`) with custom `NoiseConfig`, Portuguese C/E keys, five-option MC, weighted keyword rules, and an application JSON object `{ "origem": "oficial", "questoes": [...] }` built with `hemodoc.json.*`.

```bash
blood build basic_consumer.main -o /tmp/bc-smoke && /tmp/bc-smoke
blood build concurso_adapter.main -o /tmp/ca-smoke && /tmp/ca-smoke
```

## Schema & Batch Pipeline

Batch jobs are a JSON object with a `jobs` array. The contract lives in [`schemas/manifest.schema.json`](schemas/manifest.schema.json). A complete sample, including `document`, `true_false`, and `multiple_choice` profiles, is [`fixtures/sample-manifest.json`](fixtures/sample-manifest.json).

`hemodoc.manifest.parse_manifest` reads that JSON; `hemodoc.pipeline.fetch_job_files` fills an inbox; `hemodoc.pipeline.run_job` extracts and optionally parses under the three service effects. Profiles: `document`, `true_false`, `multiple_choice`.

## Security Model & Limitations

- **SSRF:** every hop runs `validate_url`. Blocked: credentials in URLs, non-http(s) schemes, `localhost` / `.localhost` / `.local`, IPv4 unspecified/loopback/RFC1918/link-local/CGNAT (`100.64/10`)/Alibaba IMDS (`100.100.100.200`)/multicast+, IPv6 unspecified/loopback/link-local/ULA/multicast, and **IPv4-mapped IPv6** (dotted `::ffff:127.0.0.1` and hex `::ffff:7f00:1`).
- **Redirects:** curl is invoked **without `-L`**. Each 30x `Location` is resolved and re-checked before the next GET. `max_redirects` defaults to 10.
- **User-Agent:** honest `Hemodoc/0.1 (+https://github.com/PauloFranco/hemodoc)` (`hemodoc.fetch.DEFAULT_USER_AGENT`).
- **robots.txt:** RFC 9309 subset (exact User-Agent group or `*`), longest matching prefix, `Allow` beats `Disallow` on equal length.
- **No secrets:** no cookies, credentials, CAPTCHA bypass, or cloud API exfiltration. Bodies are size-capped (`max_body_bytes`, default 32 MiB).
- **TLS:** Blood's pre-alpha stack is **TLS 1.3-only and unaudited**. Live public downloads should use `HttpTransport.CurlCli` (system curl, TLS 1.2 and 1.3). Prefer `--offline` plus a populated inbox when the network is untrusted or unavailable.
- **PDFs:** encrypted (`/Encrypt`) and scanned/image-only files will not yield usable text. `inspect_pdf_bytes` reports encryption, estimated `/Type /Page` count, and `/ToUnicode`.

## Development

Toolchain: Blood **0.0.25** (`workspace.blood` `toolchain: "0.0.25"`). Native tests and `blood build` need **Clang 16+** and **LLD**. The VM engine does not.

Supported for development: **WSL2 / Linux x86-64** (primary) and **macOS arm64**. Windows hosts should run Blood inside WSL2.

```bash
export PATH="$HOME/.blood/bin:$HOME/.local/bin:$PATH"
blood check
blood lint
blood test --engine vm
blood test
blood build hemodoc_cli.main --release
```

`blood lint` may still report the two pre-existing `bool_param_flag` advice items on `src/fetch.blood` (`download_file`) and `src/json.blood` (`push_kv_*` comma flags). Those are library signatures, not new findings.

## License & Credits

- **License:** MIT — see [`LICENSE`](LICENSE) (Copyright (c) 2026 Paulo Franco).
- **Language:** [Blood](https://github.com/anomalyco/blood) (`anomalyco/blood`), MIT.
- **PDF text:** [sn41lz/bpdf](https://github.com/sn41lz/bpdf), MIT, invoked as an optional external binary.
- **Clean-room:** hemodoc is original MIT Blood. **No code was copied from AGPL-3.0 projects.**

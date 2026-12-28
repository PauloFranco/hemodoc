<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/hemodoc-dark.svg">
    <img alt="hemodoc" src="docs/brand/hemodoc-light.svg" width="420">
  </picture>

**A pure-Blood library and CLI for crawling public sites, extracting PDFs, and parsing structured assessments.**

[Website](https://hemodoc.cloud.run) · [Docs Mirror](https://paulofranco.github.io/hemodoc/) · [Quickstart](#quickstart) · [Docs](docs/README.md) · [CLI](docs/cli.md) · [Library](docs/library.md) · [Security](docs/security.md) · [Changelog](CHANGELOG.md) · [Agent Skill](skills/hemodoc/SKILL.md)

</div>

<p align="center">
  <img src="docs/assets/banner.png" alt="hemodoc editorial specimen card — crawl, extract, parse, and export documents in pure Blood" width="100%">
</p>

> [!WARNING]
> **hemodoc is early (`0.3.0`) and targets Blood `0.0.25`, with no backward compatibility before `1.0`.**
> Blood's own TLS stack is pre-alpha, TLS 1.3-only, and unaudited. Live public HTTP(S) downloads run through `HttpTransport.CurlCli` (system `curl`, TLS 1.2/1.3).

hemodoc crawls public HTTP(S) pages, extracts PDF and plain-text documents, and parses pluggable true/false and multiple-choice assessments into JSON, JSONL, or Markdown.

- **Pure-Blood PDF engine.** Pure Blood `0.0.25` with our companion [`bloodletting@v0.1.0`](https://github.com/PauloFranco/bloodletting) PDF engine (`caps: []`) — zero external PDF binaries and no `std.sys.Process` needed for PDF extraction.
- **Typed service effects.** Network, PDF extraction, and item classification sit behind `HttpTransport`, `PdfExtractor`, and `ItemClassifier` — wired with `provide { ... }` at entry or test boundaries.
- **SSRF-hardened per hop.** `validate_url` blocks credentials, non-http(s) schemes, local hosts, private/link-local/CGNAT/IMDS IPv4, private/multicast IPv6, and IPv4-mapped IPv6. System `curl` runs without `-L`.
- **RFC 9309 crawling.** Exact user-agent or `*` groups, longest matching prefix, `Allow` wins on equal length, BFS traversal with depth/page/prefix caps.
- **Pluggable assessment parsing.** Generic true/false (English or Portuguese C/E) and multiple-choice booklet parsers with `KeyLayout.Auto` answer keys and weighted keyword classification.
- **VM and native parity.** Tested under both `blood test --engine vm` and native builds via `blood test`.

## Quickstart

### Import as a Blood library

The repository root package *is* the importable library (`name: "hemodoc"`, no `entry:`):

```sh
blood pkg add github:PauloFranco/hemodoc@v0.3.0 --caps Fs,Process
```

Or declare it in `package.blood`:

```blood
Dep {
    name: "hemodoc"
    source: .Git { url: "https://github.com/PauloFranco/hemodoc.git", tag: "v0.3.0" }
    caps: [.Fs, .Process]
}
```

Our companion [`bloodletting@v0.1.0`](https://github.com/PauloFranco/bloodletting) PDF engine resolves transitively with `caps: []`. `.Process` is only needed for live HTTP(S) downloads via `HttpTransport.CurlCli`, not for PDF extraction.

### Build the CLI

```sh
blood build hemodoc_cli.main --release
```

### Or paste this prompt into your coding agent

```text
Set up hemodoc from https://github.com/PauloFranco/hemodoc and read skills/hemodoc/SKILL.md.
```

See [Quickstart](docs/quickstart.md) for Blood `0.0.25` toolchain setup, library installation, and development commands.

## Pipeline & effects

<p align="center">
  <img src="docs/assets/architecture.svg" alt="hemodoc five-stage pipeline and three Blood service effects" width="100%">
</p>

| Service | Default / layers |
| --- | --- |
| `hemodoc.fetch.HttpTransport` | default `Unavailable`; `CurlCli` (live `curl`, no `-L`); `Mock(routes)` |
| `hemodoc.pdf.PdfExtractor` | `Native` (`needs { std.sys.Fs }`, pure-Blood `bloodletting`); `PlainText`; `Stub(text)`; `MapStub(files)` |
| `hemodoc.structured.classifier.ItemClassifier` | default `Noop`; `KeywordRules(move rules, move default_category)` |

## Examples

### Crawl offline with `HttpTransport.Mock`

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

### Extract documents

```blood
// Pure in-memory PDF extraction (zero host capabilities) via bloodletting@v0.1.0.
let raw_text = hemodoc.pdf.extract_pdf_bytes(pdf_bytes)?

// Live PDFs from disk via pure-Blood PdfExtractor.Native (needs Fs only, no Process).
provide { hemodoc.pdf.PdfExtractor.Native } {
    let doc = hemodoc.doc.extract_document("report.pdf", hemodoc.doc.default_noise_rules())?
    let md = hemodoc.export.encode_document_markdown(doc)
}

// Pre-extracted .txt (CLI --from-text / VM tests).
provide { hemodoc.pdf.PdfExtractor.PlainText } {
    let doc = hemodoc.doc.extract_document("report.txt", hemodoc.doc.default_noise_rules())?
}

// In-memory stub (form-feed `\f` splits pages).
provide { hemodoc.pdf.PdfExtractor.Stub("# Title\nPage one\fPage two") } {
    let doc = hemodoc.doc.extract_document("virtual.pdf", hemodoc.doc.default_noise_rules())?
}
```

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

### Fixture smoke (no network)

```sh
hemodoc --version
hemodoc extract fixtures/sample-report.txt --from-text --format md
hemodoc parse --profile true_false --input fixtures/sample-tf-quiz.txt \
    --answer-key fixtures/sample-tf-key.txt --from-text --format json
hemodoc parse --profile multiple_choice --input fixtures/sample-mc-quiz.txt \
    --answer-key fixtures/sample-mc-key.txt --booklet "BOOKLET 1" \
    --from-text --format jsonl
hemodoc run --manifest fixtures/sample-manifest.json --inbox-dir fixtures \
    --out-dir /tmp/hemodoc-out --from-text --offline --format json
```

## Repository

| Directory | Contents |
| --- | --- |
| [`src/`](src/) | Pure-Blood library (`hemodoc.*`, 14 modules) |
| [`cli/`](cli/) | Standalone `hemodoc` CLI binary (`hemodoc_cli.main`) |
| [`examples/`](examples/) | Consumer packages ([`basic_consumer`](examples/basic_consumer), [`concurso_adapter`](examples/concurso_adapter)) |
| [`fixtures/`](fixtures/) | Offline HTML, robots, report, quiz, key, and manifest samples |
| [`schemas/`](schemas/) | JSON Schema contract ([`manifest.schema.json`](schemas/manifest.schema.json)) |
| [`docs/`](docs/README.md) | Printed-sheet guides, API manual, CLI reference, security model, brand assets |
| [`site/`](site/index.html) | Zero-build interactive documentation site (`Ink` & `Paper` themes) |
| [`skills/hemodoc/`](skills/hemodoc/SKILL.md) | Concise instructions for coding agents |
| [`CHANGELOG.md`](CHANGELOG.md) | Release notes and API history |

---

[Docs](docs/README.md) · [Architecture](docs/architecture.md) · [Security](docs/security.md) · [Brand](docs/brand/README.md) · [Agent Skill](skills/hemodoc/SKILL.md)

hemodoc is [MIT licensed](LICENSE). Built in [Blood](https://github.com/anomalyco/blood). Clean-room implementation.

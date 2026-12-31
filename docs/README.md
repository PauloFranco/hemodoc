# hemodoc documentation

| Task | Start here |
| --- | --- |
| Install Blood `0.0.28`, import `hemodoc`, and build the CLI | [Quickstart](quickstart.md) |
| Look up namespaces, types, functions, and service layers | [Library API](library.md) |
| Run `inspect`, `extract`, `fetch`, `crawl`, `parse`, or `run` | [CLI reference](cli.md) |
| Understand the 5-stage pipeline, `bloodletting`, and manifest batching | [Architecture](architecture.md) |
| Review SSRF rules, redirect safety, TLS posture, and PDF limits | [Security](security.md) |
| Use the wordmark, palette, and ink-filter tokens | [Brand & design tokens](brand/README.md) |
| Point a coding agent at `hemodoc` | [Agent skill](../skills/hemodoc/SKILL.md) |
| See release notes and API changes | [Changelog](../CHANGELOG.md) |
| Browse the interactive printed-sheet site | [hemodoc.cloud.run](https://hemodoc.cloud.run) · [GitHub Pages](https://paulofranco.github.io/hemodoc/) (local: [`site/index.html`](../site/index.html)) |

## How it works

- **Five stages, clean seams.** `fetch` → `crawl` → `extract` → `parse` → `export`, coordinated for batch jobs by `manifest` and `pipeline`.
- **Effects at the edges.** Pure helpers perform zero I/O. Network (`HttpTransport`), PDF text extraction (`PdfExtractor`), and classification (`ItemClassifier`) are provided explicitly by the caller or test.
- **Fail-closed networking.** Every URL and every 30x `Location` hop passes `validate_url`; `HttpTransport.CurlCli` runs system `curl` without `-L`.
- **Domain-agnostic core.** `hemodoc` emits generic `Document`, `CrawlResult`, and `Assessment` structures. Application schemas live in consumers such as [`examples/basic_consumer`](../examples/basic_consumer) and [`examples/concurso_adapter`](../examples/concurso_adapter).

## Module toolbox

| Module | Role | Source |
| --- | --- | --- |
| `hemodoc.text` | UTF-8 slugs, Latin-1/ASCII folding, newline & control sanitizing | [`src/text.blood`](../src/text.blood) |
| `hemodoc.json` | Minimal RFC 8259 writers and `std.json.Value` readers | [`src/json.blood`](../src/json.blood) |
| `hemodoc.pdf` | Pure-Blood `bloodletting` inspection, `extract_pdf_bytes`, and `PdfExtractor` service | [`src/pdf.blood`](../src/pdf.blood) |
| `hemodoc.doc` | Pages, noise stripping, headings, `extract_document` | [`src/doc.blood`](../src/doc.blood) |
| `hemodoc.fetch` | Per-hop SSRF HTTP GET (`fetch_bytes`, `download_file`) | [`src/fetch.blood`](../src/fetch.blood) |
| `hemodoc.crawl` | RFC 9309 `robots.txt`, HTML link discovery, BFS crawl | [`src/crawl.blood`](../src/crawl.blood) |
| `hemodoc.export` | JSON / JSONL / Markdown encoders for docs, crawls, assessments | [`src/export.blood`](../src/export.blood) |
| `hemodoc.manifest` | Batch job list (`parse_manifest`, `filter_jobs`) | [`src/manifest.blood`](../src/manifest.blood) |
| `hemodoc.pipeline` | Offline-testable fetch → extract → parse batch runner | [`src/pipeline.blood`](../src/pipeline.blood) |
| `hemodoc.structured.types` | `Assessment`, `ParseConfig`, `KeywordRule`, `NoiseConfig` | [`src/structured/types.blood`](../src/structured/types.blood) |
| `hemodoc.structured.classifier` | Pluggable `ItemClassifier` (`Noop`, `KeywordRules`) | [`src/structured/classifier.blood`](../src/structured/classifier.blood) |
| `hemodoc.structured.answer_key` | `KeyLayout.Auto`, explicit layouts, `merge_answer_keys` | [`src/structured/answer_key.blood`](../src/structured/answer_key.blood) |
| `hemodoc.structured.true_false` | True/False booklet parser (EN & PT C/E presets) | [`src/structured/true_false.blood`](../src/structured/true_false.blood) |
| `hemodoc.structured.multiple_choice` | Multiple-choice booklet parser | [`src/structured/multiple_choice.blood`](../src/structured/multiple_choice.blood) |

> Internal helper namespace `hemodoc.structured.util` ([`src/structured/util.blood`](../src/structured/util.blood)) supports the structured parser modules.

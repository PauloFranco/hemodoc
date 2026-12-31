---
name: hemodoc
description: Use hemodoc (pure Blood 0.0.28 library and CLI) to crawl public HTTP(S) sites, download PDFs safely with per-hop SSRF checks, extract document text/pages, and parse or classify structured true/false and multiple-choice assessments.
---

# hemodoc

Pure Blood `0.0.28` library and CLI with our companion [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) PDF engine (`caps: []`) — zero external PDF binaries. Core transforms stay pure; I/O and classification run behind three typed service effects wired with `provide { ... } { ... }`.

## Pick the right path

| Task | Use |
| --- | --- |
| Offline unit test of crawl or fetch | `provide { hemodoc.fetch.HttpTransport.Mock(routes) } { ... }` |
| Live public HTTP(S) download | `provide { hemodoc.fetch.HttpTransport.CurlCli } { ... }` (never Blood's pre-alpha TLS) |
| Live PDF extraction (Type0/Type3/ToUnicode) | `provide { hemodoc.pdf.PdfExtractor.Native } { ... }` (needs `Fs` only, no `Process`) or pure `hemodoc.pdf.extract_pdf_bytes(bytes)` |
| Pre-extracted `.txt` or VM tests | `provide { hemodoc.pdf.PdfExtractor.PlainText } { ... }` or `Stub(text)` / `MapStub(files)` |
| English / Portuguese true-false booklet | `default_tf_config(prefix)` / `portuguese_tf_config(prefix)` + `parse_true_false` |
| Five-option multiple-choice booklet | `default_mc_config(prefix)` + `parse_multiple_choice` |
| Topic tagging on parsed items | `provide { hemodoc.structured.classifier.ItemClassifier.KeywordRules(rules, default_cat) } { ... }` |
| Batch offline run from manifest | `hemodoc run --manifest <path> --inbox-dir <dir> --out-dir <dir> --from-text --offline` |

## Rules

1. **Never pass `curl -L`.** Redirect hops must flow through `hemodoc.fetch.fetch_bytes` so `validate_url` checks each `Location` target.
2. **Keep domain schemas outside `src/`.** Export generic `Document` / `Assessment` values and map them in consumer packages (see `examples/basic_consumer` and `examples/concurso_adapter`).
3. **Grant `.Fs` and `.Process`** when depending on `hemodoc` with live `HttpTransport.CurlCli`: `blood pkg add github:PauloFranco/hemodoc@v0.3.1 --caps Fs,Process`. `bloodletting@v0.1.1` resolves transitively with `caps: []`; `PdfExtractor.Native` needs only `.Fs` (no `.Process`).
4. **Use the zero-lint APIs.** Prefer `hemodoc.json.JsonObj` / `FieldSep` over raw comma flags, and pass `hemodoc.fetch.DownloadOptions` to `download_file`.
5. **No domain-specific strings in `src/` or `cli/`.** CI fails if forbidden strings appear there.
6. **No secrets or CAPTCHA bypass.** Stay honest with `DEFAULT_USER_AGENT` and respect `robots.txt`.

## CLI quick reference

Exit codes: `0` ok, `1` runtime error, `2` usage error.

```sh
hemodoc inspect <file.pdf> [--format json|text]
hemodoc extract <file> [--format md|json|text] [--out <path>] [--from-text] [--strip-line <text>] [--no-default-noise]
hemodoc fetch <url> --out <path> [--require-pdf] [--overwrite] [--max-bytes N]
hemodoc crawl <url> [--max-depth N] [--max-pages N] [--same-host|--any-host] [--path-prefix <p>] [--pdf-only] [--no-robots] [--download-dir <dir>] [--format json|text]
hemodoc parse --profile <document|true_false|multiple_choice> --input <path> [--supplemental <path>] [--answer-key <path>] [--supplemental-key <path>] [--booklet <label>] [--split-offset N] [--lang en|pt] [--format json|jsonl|md] [--out <path>] [--from-text] [--strip-line <text>]
hemodoc run --manifest <path> [--job <id>] [--profile <p>] [--inbox-dir <dir>] [--out-dir <dir>] [--format json|jsonl|md] [--offline] [--from-text]
```

## Verify changes

```sh
blood check
blood lint
blood test --engine vm
blood test
blood build hemodoc_cli.main --release
```

CI enforces `ok: 0 lint findings`. See `docs/README.md` for full guides.

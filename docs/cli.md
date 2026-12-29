# CLI reference

Build the standalone binary from the workspace root:

```sh
blood build hemodoc_cli.main --release
```

Source: [`cli/main.blood`](../cli/main.blood).

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Success |
| `1` | Runtime error (fetch, extract, parse, I/O) |
| `2` | Usage error (unknown flag, missing value, invalid choice) |

## Meta commands

```text
hemodoc --version | -V | version    Prints: hemodoc 0.3.1
hemodoc --help | -h | help          Prints usage for all six subcommands
```

## Subcommands

### `inspect`

```text
hemodoc inspect <file.pdf> [--format json|text]
```

Reads file bytes, runs `hemodoc.pdf.inspect_pdf_bytes` (backed by `bloodletting.inspect` for exact xref/ObjStm page counts, `/Encrypt`, and `/ToUnicode` detection), and outputs `encode_pdf_info_json` or a text summary.

- Default `--format`: `text`

### `extract`

```text
hemodoc extract <file> [--format md|json|text] [--out <path>]
                [--from-text] [--strip-line <text>] [--no-default-noise]
```

Uses `PdfExtractor.PlainText` when `--from-text` is passed, otherwise pure-Blood `PdfExtractor.Native` (`bloodletting@v0.1.1`, zero external PDF binary, no `std.sys.Process`). Pass `--strip-line <text>` (repeatable) to drop extra noise lines, and `--no-default-noise` to disable `default_noise_rules()`.

| `--format` | Output |
| --- | --- |
| `md` *(default)* | `encode_document_markdown` |
| `json` | `encode_document_json` |
| `text` | `Document.full_text` |

Writes `--out` atomically; otherwise writes to stdout.

### `fetch`

```text
hemodoc fetch <url> --out <path> [--require-pdf] [--overwrite] [--max-bytes N]
```

Runs `hemodoc.fetch.download_file` under `HttpTransport.CurlCli` with per-hop SSRF enforcement (no `curl -L`). Prints `downloaded:` or `skipped existing:`.

### `crawl`

```text
hemodoc crawl <url> [--max-depth N] [--max-pages N] [--same-host|--any-host]
              [--path-prefix <p>] [--pdf-only] [--no-robots]
              [--download-dir <dir>] [--format json|text]
```

Runs `hemodoc.crawl.crawl` under `HttpTransport.CurlCli`. Passing `--download-dir` fetches each discovered PDF.

- Default `--format`: `json` (`encode_crawl_result_json`)

### `parse`

```text
hemodoc parse --profile <document|true_false|multiple_choice> --input <path>
              [--supplemental <path>] [--answer-key <path>]
              [--supplemental-key <path>] [--booklet <label>]
              [--split-offset N] [--lang en|pt]
              [--format json|jsonl|md] [--out <path>]
              [--from-text] [--strip-line <text>]
```

- `document`: accepts `json` or `md` (`jsonl` returns exit code `2`). Supports repeatable `--strip-line <text>`.
- `true_false` / `multiple_choice`: uses `portuguese_tf_config` when `--lang pt`, else `default_tf_config` / `default_mc_config`; `KeyLayout.Auto` for keys; `ItemClassifier.Noop`. Uses `PdfExtractor.Native` by default when `--from-text` is omitted. Warnings go to stderr.

### `run`

```text
hemodoc run --manifest <path> [--job <id>] [--profile <p>]
            [--inbox-dir <dir>] [--out-dir <dir>]
            [--format json|jsonl|md] [--offline] [--from-text]
```

Runs `parse_manifest` → `filter_jobs` → `fetch_job_files` → `pipeline.run_job`.

- `--offline` binds `HttpTransport.Unavailable` (reads local inbox files only).
- Uses `PdfExtractor.PlainText` when `--from-text` is passed, otherwise `PdfExtractor.Native`.
- Writes `<out-dir>/<job.id>.<ext>`.

## Offline fixture smoke

Run all checks locally with zero network access:

```sh
hemodoc --version
hemodoc --help
hemodoc inspect fixtures/sample-report.txt --format text || true
hemodoc extract fixtures/sample-report.txt --from-text --format md
hemodoc parse --profile true_false --input fixtures/sample-tf-quiz.txt \
    --answer-key fixtures/sample-tf-key.txt --from-text --format json
hemodoc parse --profile multiple_choice --input fixtures/sample-mc-quiz.txt \
    --answer-key fixtures/sample-mc-key.txt --booklet "BOOKLET 1" \
    --from-text --format jsonl
hemodoc run --manifest fixtures/sample-manifest.json --inbox-dir fixtures \
    --out-dir /tmp/hemodoc-out --from-text --offline --format json
```

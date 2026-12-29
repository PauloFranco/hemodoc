# Architecture

`hemodoc` is organized as a five-stage pure-Blood document pipeline coordinated by an optional batch manifest rail and three pluggable service effects.

<p align="center">
  <img src="assets/architecture.svg" alt="hemodoc five-stage pipeline and three Blood service effects" width="100%">
</p>

## Five-stage pipeline

| Stage | Module(s) | Responsibility |
| --- | --- | --- |
| `01 FETCH` | `hemodoc.fetch` | Per-hop SSRF validation, redirect loop without `curl -L`, size cap, `%PDF-` check |
| `02 CRAWL` | `hemodoc.crawl` | RFC 9309 `robots.txt` rules, HTML `<a href>` discovery, bounded BFS |
| `03 EXTRACT` | `hemodoc.pdf`, `hemodoc.doc` | `bloodletting` xref/ObjStm inspection, pure-Blood text extraction, page splits, noise rules, headings |
| `04 PARSE` | `hemodoc.structured.*` | True/false and multiple-choice booklets, `KeyLayout.Auto` answer keys, keyword classification |
| `05 EXPORT` | `hemodoc.export` | Deterministic JSON, JSONL, and Markdown serializers |

<p align="center">
  <img src="assets/pipeline-plate.png" alt="Editorial risograph print showing a web crawl lattice passing through a crimson dissection aperture into structured archival records" width="100%">
</p>

## Pure-Blood PDF engine (`bloodletting`)

Blood's built-in `pkg/pdf` is a PDF 1.4–1.7 lexer designed for split/merge and raw object access. Its text extractor is **ASCII single-byte only** and returns `Error.Unsupported` on Type0, Type3, embedded, or `/ToUnicode` fonts — the encodings used by most real-world published booklets.

`hemodoc` `0.3.1` therefore embeds our pure-Blood [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) engine (`caps: []`) with **zero external PDF binaries**:

- `hemodoc.pdf.inspect_pdf_bytes` delegates to `bloodletting.inspect` for exact xref/ObjStm page counts, `/Encrypt`, and `/ToUnicode` detection.
- `hemodoc.pdf.extract_pdf_bytes(bytes: [u8]) -> str` runs purely in memory with zero host capabilities.
- `PdfExtractor.Native` reads a PDF file (`needs { std.sys.Fs }`, no `std.sys.Process`) and extracts text with `bloodletting` — the default CLI backend when `--from-text` is omitted.
- `PlainText` reads pre-extracted `.txt` files.
- `Stub(text)` and `MapStub(files)` keep tests deterministic and in-memory.

## Batch manifest contract

Batch runs load a JSON object matching [`schemas/manifest.schema.json`](../schemas/manifest.schema.json):

```json
{
  "$schema": "../schemas/manifest.schema.json",
  "version": "0.3.1",
  "jobs": [
    {
      "id": "sample-mc",
      "title": "Sample Assessment",
      "profile": "multiple_choice",
      "inputUrl": "https://example.org/docs/sample-mc-quiz.pdf",
      "localInput": "sample-mc-quiz.txt",
      "answerKeyUrl": "https://example.org/docs/sample-mc-key.pdf",
      "localAnswerKey": "sample-mc-key.txt",
      "booklet": "BOOKLET 1",
      "splitOffset": 0
    }
  ]
}
```

Valid profiles: `document`, `true_false`, `multiple_choice`. Full fixture sample: [`fixtures/sample-manifest.json`](../fixtures/sample-manifest.json).

`hemodoc.manifest.parse_manifest` validates the contract, `filter_jobs` selects by ID/profile, `hemodoc.pipeline.fetch_job_files` populates the inbox directory, and `hemodoc.pipeline.run_job` runs extract + parse + export under the caller's chosen `HttpTransport`, `PdfExtractor`, and `ItemClassifier` layers.

## Keeping domain schemas outside core

`hemodoc` intentionally exports generic `Document`, `CrawlResult`, and `Assessment` structures rather than embedding any organization's JSON format. Two workspace examples demonstrate the pattern:

- [`examples/basic_consumer`](../examples/basic_consumer) — imports `hemodoc`, mock-crawls PDF links, stub-extracts a multi-page document, parses a true/false booklet, classifies with `ItemClassifier.KeywordRules`, and emits JSONL.
- [`examples/concurso_adapter`](../examples/concurso_adapter) — maps Brazilian *concurso público* data (`Concurso Exemplo` / `Órgão Público` / `Banca Exemplo`) with custom `NoiseConfig`, Portuguese C/E keys, five-option MC, and application JSON built with `hemodoc.json.*`.

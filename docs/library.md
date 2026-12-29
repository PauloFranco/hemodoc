# Library API

Every library module lives under `src/` in pure Blood `0.0.25` with our companion [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) PDF engine (`caps: []`) — zero external PDF binaries. Pure transforms have no `needs` clause; side effects are wired explicitly with `provide { ... } { ... }`.

Version constant: `hemodoc.VERSION` (`"0.3.1"`, [`src/version.blood`](../src/version.blood)).

## Service effects

| Service | Layer | Notes |
| --- | --- | --- |
| `hemodoc.fetch.HttpTransport` | `Unavailable` *(default)* | Offline-safe; every GET fails with `FetchError` |
| `hemodoc.fetch.HttpTransport` | `CurlCli` | Needs `{ std.sys.Fs, std.sys.Process }`; invokes `curl` without `-L` |
| `hemodoc.fetch.HttpTransport` | `Mock(routes)` | `Map<str, HttpResponse>`; missing URLs fail with `FetchError` |
| `hemodoc.pdf.PdfExtractor` | `Native` | Needs `{ std.sys.Fs }` (no `std.sys.Process`); extracts PDFs via pure-Blood `bloodletting@v0.1.1` |
| `hemodoc.pdf.PdfExtractor` | `PlainText` | Reads `.txt` files directly (ideal for `--from-text` / VM tests) |
| `hemodoc.pdf.PdfExtractor` | `Stub(text)` | Returns the same string for every path (`\f` splits pages) |
| `hemodoc.pdf.PdfExtractor` | `MapStub(files)` | Per-path in-memory fixture map |
| `hemodoc.structured.classifier.ItemClassifier` | `Noop` *(default)* | Leaves item classifications untouched |
| `hemodoc.structured.classifier.ItemClassifier` | `KeywordRules(move rules, move default_category)` | Weighted keyword scoring |

## Core modules

### `hemodoc.text` — [`src/text.blood`](../src/text.blood)

UTF-8 string normalization utilities:

- `char_count(s)`, `has_replacement_char(s)`
- `slugify(s)`, `slugify_capped(s, max_len)`, `is_valid_slug(s, max_len)`
- `fold_upper_ascii(s)`, `split_ws(line)`, `is_pure_digits(s)`, `trim_punct(s)`
- `strip_control_and_ff(s)`, `normalize_newlines(s)`, `sanitize_one_line(s)`

### `hemodoc.json` — [`src/json.blood`](../src/json.blood)

Minimal RFC 8259 writers and borrowing `std.json.Value` readers:

- Separator: `FieldSep` (`First | Next`), `sep_from_index(i)`
- Writers: `push_json_string(mut out, s)`, `push_kv_str(mut out, key, value, sep)`, `push_kv_u64(mut out, key, value, sep)`, `push_kv_bool(mut out, key, value, sep)`, `push_str_array(mut out, items)`
- Object builder: `JsonObj`, `json_obj_new()`, `JsonObj.{str_field, u64_field, bool_field, str_array_field, raw_field, finish}`
- Readers (borrowing `get_view`/`at_view`): `val_str(v, key)`, `val_u64(v, key)`, `val_bool(v, key)`, `val_str_vec(v, key)`

### `hemodoc.pdf` — [`src/pdf.blood`](../src/pdf.blood)

- Types: `PdfError`, `PdfInfo`
- Functions:
  - `has_pdf_magic(bytes)`
  - `inspect_pdf_bytes(bytes)` — delegates to `bloodletting.inspect` for exact xref/ObjStm page counts, `/Encrypt`, and `/ToUnicode` detection
  - `extract_pdf_bytes(bytes: [u8]) -> str` — pure in-memory extraction via `bloodletting@v0.1.1` (zero host capabilities)
  - `validate_pdf_file(path)` *(needs `std.sys.Fs`)*
- Service: `PdfExtractor` (`Native`, `PlainText`, `Stub`, `MapStub`)

### `hemodoc.doc` — [`src/doc.blood`](../src/doc.blood)

- Types: `DiagnosticLevel`, `Diagnostic`, `NoiseRules`, `Page`, `Section`, `Document`
- Defaults: `default_noise_rules()` (strips `DRAFT`, `SCRATCH`, `RASCUNHO`, and `ESPACO LIVRE` case- and accent-insensitively, plus `Page N of M`, `Página N de M`, `N / M`, and `- N -` page numbers)
- Functions: `parse_document_text(source, raw_text, rules)` *(preserves non-heading preamble lines before the first heading)*, `extract_document(source_path, rules)` *(needs `PdfExtractor`, fails `PdfError`)*
- Markdown export (`hemodoc.export.encode_document_markdown`) avoids duplicating `## <title>` immediately beneath `# <title>`.

### `hemodoc.fetch` — [`src/fetch.blood`](../src/fetch.blood)

- Constant: `DEFAULT_USER_AGENT` (`"Hemodoc/0.1 (+https://github.com/PauloFranco/hemodoc)"`)
- Types: `FetchError`, `FetchConfig`, `HttpResponse`, `DownloadOptions`
- Defaults & builders: `default_fetch_config()` (`max_redirects: 10`, `max_body_bytes: 33_554_432`, `connect_timeout_secs: 20`, `max_time_secs: 120`), `default_download_options()`, `pdf_download_options()`, `DownloadOptions.{with_require_pdf, with_overwrite}`
- SSRF validators: `parse_ipv4(host)`, `is_blocked_ipv4(a, b, c, d)`, `is_blocked_ipv6(raw_host)`, `validate_host_ssrf(host)`, `validate_url(raw_url)`
- Fetching: `fetch_bytes(initial_url, cfg)`, `fetch_pdf_bytes(initial_url, cfg)`, `download_file(url, out_path, cfg, opts)` *(takes `DownloadOptions`, needs `HttpTransport`, fails `FetchError`)*

### `hemodoc.crawl` — [`src/crawl.blood`](../src/crawl.blood)

- Types: `RobotsPolicy`, `DiscoveredLink`, `CrawlConfig`, `CrawlResult`
- Defaults: `default_crawl_config()`
- Functions: `parse_robots_txt(robots_text, user_agent)`, `is_path_allowed(policy, path)`, `is_likely_pdf_url(url)`, `extract_html_links(html, base_url)`, `crawl(seed_url, cfg)` *(needs `HttpTransport`, fails `FetchError`)*

### `hemodoc.export` — [`src/export.blood`](../src/export.blood)

- `encode_pdf_info_json(info, source)`
- `encode_document_json(doc)`, `encode_document_markdown(doc)`
- `encode_crawl_result_json(res)`
- `encode_assessment_json(a)`, `encode_assessment_jsonl(a)`, `encode_assessment_markdown(a)`

### `hemodoc.manifest` — [`src/manifest.blood`](../src/manifest.blood)

- Types: `ManifestError`, `SupplementalSource`, `Job`, `Manifest`
- Functions: `parse_manifest(json_text)` *(fails `ManifestError`)*, `filter_jobs(m, id_filter, profile_filter)`

### `hemodoc.pipeline` — [`src/pipeline.blood`](../src/pipeline.blood)

- Types: `PipelineError`, `JobOutput`, `BatchFetchSummary`, `InputMode`
- Functions: `resolve_inbox_path(inbox_dir, local_path)`, `extract_file_to_markdown(path, rules)`, `extract_file_to_json(path, rules)`, `fetch_and_extract_pdf(...)`, `fetch_job_files(...)`, `run_job(...)`

## Structured assessment modules

### `hemodoc.structured.types` — [`src/structured/types.blood`](../src/structured/types.blood)

- Types: `ItemFormat`, `ChoiceOption`, `StructuredItem`, `AnswerKey`, `Classification`, `KeywordRule`, `NoiseConfig`, `ParseConfig`, `Assessment`, `ValidationIssue`
- Defaults & presets:
  - `empty_answer_key()`
  - `default_noise_config()`
  - `default_tf_config(id_prefix)` — English true/false
  - `portuguese_tf_config(id_prefix)` — Portuguese true/false (`C`/`Certo`, `E`/`Errado`)
  - `default_mc_config(id_prefix)` — Five-option multiple choice
- Helpers: `format_name(f)`, `make_item_id(id_prefix, number)`, `validate_assessment(a)`

### `hemodoc.structured.classifier` — [`src/structured/classifier.blood`](../src/structured/classifier.blood)

- Service: `ItemClassifier` (`Noop` default, `KeywordRules`)
- Functions: `classify_with_keyword_rules(...)`, `classify_assessment(a)` *(needs `ItemClassifier`)*

### `hemodoc.structured.answer_key` — [`src/structured/answer_key.blood`](../src/structured/answer_key.blood)

- Enum: `KeyLayout` (use `KeyLayout.Auto` for automatic detection or explicit layouts)
- Functions: `parse_answer_key(...)`, `merge_answer_keys(...)`

### `hemodoc.structured.true_false` — [`src/structured/true_false.blood`](../src/structured/true_false.blood)

- `parse_true_false(...)`
- `parse_true_false_split(...)`

### `hemodoc.structured.multiple_choice` — [`src/structured/multiple_choice.blood`](../src/structured/multiple_choice.blood)

- `parse_multiple_choice(...)`
- `parse_multiple_choice_split(...)`

## Composition example

```blood
let cfg = hemodoc.structured.types.portuguese_tf_config("sample-pt")
let key = hemodoc.structured.answer_key.parse_answer_key(
    "Item 1 2\nKey C E\n",
    hemodoc.structured.answer_key.KeyLayout.Auto,
    "",
    cfg.option_keys,
    cfg.void_tokens
)
let parsed = hemodoc.structured.true_false.parse_true_false(raw_text, .Some(key), cfg)
let issues = hemodoc.structured.types.validate_assessment(parsed)
provide { hemodoc.structured.classifier.ItemClassifier.KeywordRules(rules, "General") } {
    let classified = hemodoc.structured.classifier.classify_assessment(parsed)
    let json = hemodoc.export.encode_assessment_json(classified)
}
```

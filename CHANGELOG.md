# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-28

### Added

- `hemodoc.json.JsonObj` fluent object builder and `sep_from_index`.
- `hemodoc.fetch.DownloadOptions` with `default_download_options`, `pdf_download_options`, `with_require_pdf`, and `with_overwrite`.
- CLI `--strip-line <text>` (repeatable on `extract` and `parse`) and `--no-default-noise` (on `extract`).
- `CHANGELOG.md`.
- Strict zero-lint, CLI smoke, and example run CI gates.

### Changed

- `hemodoc.fetch.download_file` now takes `DownloadOptions` (eliminating `bool_param_flag`).
- `hemodoc.json.push_kv_str`, `push_kv_u64`, and `push_kv_bool` now take `FieldSep` (`First | Next`) (eliminating `bool_param_flag`).
- `hemodoc.json.val_*` uses borrowing `get_view`/`at_view` instead of cloning.

### Fixed

- `default_noise_rules()` strips `DRAFT`, `SCRATCH`, `RASCUNHO`, and `ESPACO LIVRE` case- and accent-insensitively.
- `is_page_number_line` handles `Page N of M`, `Página N de M`, `N / M`, and `- N -`.
- `parse_document_text` preserves non-heading preamble lines before the first heading.
- `encode_document_markdown` avoids duplicating `## <title>` immediately beneath `# <title>`.
- Removed redundant fold checks in `heading_from_all_caps`.

## [0.1.0] - 2026-12-28

### Added

- Initial standalone public Blood `0.0.25` release (`hemodoc` library, `hemodoc_cli`, `basic_consumer` and `concurso_adapter` examples, JSON manifest schema, domain-agnostic fixtures, GitHub Actions CI).

[0.2.0]: https://github.com/PauloFranco/hemodoc/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/PauloFranco/hemodoc/releases/tag/v0.1.0

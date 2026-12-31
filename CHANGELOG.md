# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Target Blood `0.0.28` (`workspace.blood` toolchain pin). Library and CLI source for `hemodoc@v0.3.1` needed no API rewrites under Blood `0.0.28`.

## [0.3.1] - 2026-12-28

### Changed

- Upgraded companion [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) (`caps: []`) PDF engine dependency.

### Fixed

- Partial 1-byte `/ToUnicode` CMap + `/Encoding` `/Differences` fallback now emits clean mapped text with zero `U+FFFD` replacement characters on unmapped subset glyph names (such as `/g1848`).
- Multi-page PDF extraction separates pages with `\n\f\n` boundaries, preventing page N's last line from merging with page N+1's first line.

## [0.3.0] - 2026-12-28

### Added

- Pure-Blood [`bloodletting@v0.1.0`](https://github.com/PauloFranco/bloodletting) (`caps: []`) PDF engine dependency — zero external PDF binaries.
- `hemodoc.pdf.extract_pdf_bytes(bytes: [u8]) -> str` (pure, zero host capabilities).
- `hemodoc.pdf.PdfExtractor.Native` (`needs { std.sys.Fs }`, no `std.sys.Process`).

### Changed

- `hemodoc.pdf.inspect_pdf_bytes` now delegates to `bloodletting.inspect` for exact xref/ObjStm page counts, `/Encrypt`, and `/ToUnicode` detection.
- CLI uses `PdfExtractor.Native` by default when `--from-text` is omitted.
- Updated all documentation, interactive docs site, architecture SVGs, and `skills/hemodoc/SKILL.md` to `v0.3.0`.

### Removed

- `PdfExtractor.BpdfCli` layer.
- CLI `--bpdf-bin` flag.
- All dependency on external `sn41lz/bpdf` binaries for text extraction.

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

[0.3.1]: https://github.com/PauloFranco/hemodoc/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/PauloFranco/hemodoc/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/PauloFranco/hemodoc/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/PauloFranco/hemodoc/releases/tag/v0.1.0

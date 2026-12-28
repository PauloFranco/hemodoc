# Blood Ecosystem Research, Alternatives Audit & WSL2 Toolchain Verification

> **Date:** 2026-12-28 · **Base commit:** `080c220` (`PauloFranco/blood-ecosystem-research`)  
> **Scope:** Evaluate existing **Blood** (`blood-lang.org`, `anomalyco/blood`) repositories before building a Brazilian *concurso público* exam PDF crawler/parser (`Cadernos de Provas` + `Gabaritos Definitivos` for Cebraspe, Cesgranrio, FGV, and FCC) emitting JSON packs matching `database/seed_packs/pack.schema.json`.  
> **Toolchain verified:** Blood `0.0.25` in WSL2 (`Ubuntu-26.04`).

---

## 1. Executive Verdict

**Is there an existing Blood crawler/parser for Brazilian *concurso* PDFs (Cebraspe, Cesgranrio, FGV, FCC)?**

**No.** Across GitHub repository searches (`blood-lang`, `topic:blood-lang`, `blood concurso`, `bpdf blood`, `blood-lang.org`) and the two major curated awesome lists ([`devswha/awesome-blood`](https://github.com/devswha/awesome-blood) and [`govard108/awesome-blood`](https://github.com/govard108/awesome-blood), synced 2026-12-28), there is **zero** existing Blood crawler, scraper, or parser targeting Brazilian *concurso público* exam booklets or *gabaritos* from Cebraspe, Cesgranrio, FGV, or FCC.
- The only GitHub match for `blood concurso` is `DataLabUsal/BloodPrediction` (an unrelated 2016 R project for a DrivenData competition).
- Several Brazilian developers publish Blood projects (e.g., `vinibarbosabr/bloog`, `oieduardorabelo/bloodgraph`, `8bury/sync2gether`), confirming growing local adoption, but none handle *concursos*.

**Recommended path:** Build a minimal, project-owned Blood tool at `tools/apostilando-crawler/` with:
- A **pluggable `PdfExtractor` service effect** backed by **`sn41lz/bpdf`** (MIT CLI binary `bpdf text`, best raw-text/LZW/CFF/WinAnsi/ToUnicode coverage) **or** **`aligunesv/bpdf`** (MIT pure-Blood library `src/lib.blood`, Blood `0.0.24+`, structured JSON blocks/tables — verify both against real exam PDFs).
- A **minimal project-owned HTTP fetcher** using `anomalyco/blood`'s `pkg/http` (adapting *concepts*, not code, from `kllymx/firecrawl-blood`), **plus a mandatory local PDF drop-folder fallback** (`--offline` / `--drop-dir`) for TLS 1.2-only, archived, or anti-bot-gated portals.
- **Custom banca parsers** (`cebraspe_tf`, `cesgranrio_mc5`, `fgv_mc5`, `fcc_mc5`), a *Gabarito Definitivo* matcher, and a strict `pack.schema.json` JSON emitter (`origin: "oficial"`).

---

## 2. Existing Blood Alternatives Audit

### 2.1 Comparison Table

| Repository | License | Stars / Pushed | Purpose | Blood Version | Reuse Verdict |
|---|---|---|---|---|---|
| [`kllymx/firecrawl-blood`](https://github.com/kllymx/firecrawl-blood) (`fcb`) | **AGPL-3.0** | ★187 · 2026-12-27 | Web scrape, crawl, map, local HTTP API (`/v2/scrape`) | `0.0.24` (`v0.0.24` lock) | **Pattern reference only** — do **not** copy code (AGPL-3.0). Skips PDFs locally; cloud fallback on by default; TLS 1.3-only. |
| [`sn41lz/bpdf`](https://github.com/sn41lz/bpdf) (`bpdf`) | **MIT** | ★2 · 2026-12-26 | PDF → Markdown, plain text, metadata, search, MCP CLI (799 KB) | `0.0.23` (Clang 16+) | **Strong reuse candidate (CLI binary)** — `bpdf text` preserves line breaks + `\f` page breaks; Flate/LZW/ASCII85/ASCIIHex/RunLength; ToUnicode, WinAnsi, CFF. |
| [`aligunesv/bpdf`](https://github.com/aligunesv/bpdf) (`bpdf`) | **MIT** | ★1 · 2026-12-26 | PDF → Markdown & JSON converter + **library API** (`src/lib.blood`, ~603 KB) | `0.0.24+` | **Strong reuse candidate (Blood library dep)** — zero deps, zero `unsafe`, `pdf_to_json` + aligned table detection + ToUnicode/WinAnsi/Form XObjects. No LZW/plain-text mode yet. |
| [`anomalyco/blood`](https://github.com/anomalyco/blood) (`pkg/pdf`) | **MIT** | ★18,448 · 2026-12-28 | Foundational PDF 1.4–1.7 lexer, xref/ObjStm, split/merge, raw text | `0.0.25` (official) | **Not sufficient for text extraction** — ASCII single-byte only; returns `Error.Unsupported` on Type0, Type3, embedded, or `/ToUnicode` fonts. Good for PDF inspection/split-merge if ever needed. |
| [`anomalyco/blood`](https://github.com/anomalyco/blood) (`pkg/http`, `pkg/regex`, `pkg/html`, `pkg/tls`) | **MIT** | ★18,448 · 2026-12-28 | Official HTTP/1.1+2, regex/PCRE, HTML entities, TLS 1.3 | `0.0.25` (official) | **Reuse directly** as `.Blood` dependencies (`http`, `regex`). Note: `pkg/tls` is TLS 1.3-only and unaudited. |
| [`jamesward/blood-fetch`](https://github.com/jamesward/blood-fetch) | **MIT** | — (active) | SSRF-guarded URL fetcher + custom **TLS 1.2** client | `0.0.25` | **Optional reference** for TLS 1.2 & DNS-rebinding-safe SSRF checks (still unaudited pre-alpha TLS). |
| [`0xMassi/blood-tls`](https://github.com/0xMassi/blood-tls) | **MIT** | — (2026-12-24) | From-scratch TLS 1.2, TLS 1.3 & HTTP/2 experimental client | Recent (`0.0.24+`) | **Avoid for now** — explicitly experimental, skips checks, uses `ffi` (`blood_tls_roots`, `blood_tls_fetch`), unaudited. |
| [`qnoox/bpypdf`](https://github.com/qnoox/bpypdf) | **BSD-3-Clause** | — | Python `pypdf`-compatible API backed by a Blood PDF engine | Recent | **Not needed** — Python wrapper; Apostilando's crawler targets pure Blood CLI. |
| [`luisfelipeluis49/blood-pdf`](https://github.com/luisfelipeluis49/blood-pdf) | **MIT** | ★13 · 2026-12-27 | HTML/CSS → PDF generator (Wasm, ~0.33 MB) | Recent | **Wrong direction** — generates PDFs from HTML/CSS, does **not** extract text from PDFs. |
| [`ikurotime/blood-pdf`](https://github.com/ikurotime/blood-pdf) | **MIT** | — | PDF parser & pixel renderer (PDF Arena, Spanish docs) | `0.0.19` | **Skip** — pixel rasterizer on older Blood `0.0.19`, depends on `pkg/image`. |
| [`pcstyleorg/bloody-markitdown`](https://github.com/pcstyleorg/bloody-markitdown) | **MIT** | — | Port of Microsoft MarkItDown (PDF/Office/HTML → Markdown) | `0.0.19` | **Skip** — overly broad scope (Office/audio/ZIP), targets older `0.0.19`. |

*(Note: Unauthenticated GitHub REST API search hit rate limits partway through secondary keyword queries; primary repo inspections, `raw.githubusercontent.com` source reads, and both curated `awesome-blood` catalogs succeeded in full.)*

---

### 2.2 Deep Dive: `kllymx/firecrawl-blood` (`fcb` v0.3.1)

- **Repository:** `https://github.com/kllymx/firecrawl-blood`
- **License:** **AGPL-3.0** (ports cleaning rules/layout from Firecrawl Local). Bundles MIT Blood std/`http`, MPL-2.0 Mozilla CA roots & Public Suffix List, and BSD-3 WHATWG charset tables. **Do not vendor or copy code** into Apostilando to avoid AGPL-3.0 copyleft contamination.
- **Manifest (`package.blood`):**
  ```blood
  Package {
      name: "fcb"
      version: "0.3.1"
      entry: "fcb.main"
      deps: [
          Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
      ]
      grants: [
          Grant { via: ["http", "schedule"], caps: [.Clock] }
          Grant { via: ["http", "tls"], caps: [.Fs] }
          Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
      ]
  }
  ```
  `package.lock` pins `http`, `html`, `schedule`, `tls`, and `tls.io` to `anomalyco/blood` tag `v0.0.24` (`commit 41b020de...`).
- **Source modules inspected:** `README.md`, `GUIDE.md`, `fetch.blood`, `scrape.blood`, `crawl.blood`, `main.blood`, `LICENSE`.
- **PDF support:** **None locally.**
  - `scrape.blood`: `is_text_type(ctype)` only accepts empty, `html`, `text/`, or `xml`. Binary PDFs trigger: `"$ctype is not parsed on this machine (Firecrawl Local parses PDFs and Office files; fcb hands them to Firecrawl cloud, unless the address is private)"`.
  - `crawl.blood`: `skipped_extension(path)` explicitly skips `"pdf"`, `"doc"`, `"docx"`, etc.
- **Cloud fallback caveat:** **ON by default** for `scrape` and `serve` (sends full URL to `https://api.firecrawl.dev` on connection failure, bot check, or PDF responses). Must set `FIRECRAWL_CLOUD=off` to keep requests local.
- **TLS / HTTP caveats:**
  - **TLS 1.3 only** (`pkg/tls` limitation) — TLS 1.2-only sites fail locally!
  - **Strict HTTP/1.1 parser** — some replies rejected as `bad reply at byte N`; no HTTP/2 client in `fcb`'s flow.
  - Pre-alpha, **unaudited TLS** (`blood-lang.org` explicitly warns: public pages only, not for production/secrets).
  - HTML-to-Markdown is a fast streaming scanner (decodes only common entities — `&eacute;` stays literal!).
- **Patterns worth adapting (clean-room):**
  1. Capability-layered network service (`pub shareable service Web` + `Direct` layer) for easy unit-test stubbing without network.
  2. `Guarded` layer wrapping `http.HostLookup` to reject link-local and cloud metadata IPs (`169.254.0.0/16`, `100.100.100.200`, `fe80::/10`, plus IPv4-mapped IPv6 forms).
  3. `wire_url()` normalizing URLs via `std.url.parse(url)` / `.href()` before requests.
  4. Request bounds: `with_timeout(http.ClientTimeout { total_ms })`, `with_max_response_bytes(MAX_BODY)` (`33_554_432` = 32 MiB), redirect cap (`HOPS_MAX = 10`).
  5. RFC 9309 `robots.txt` parsing, `one_line()` terminal-escape sanitization, and `std.sys.Fs.write_atomic(...)` for safe outputs.
  6. CLI structure: `parse_args(std.os.args())` returning `Args` with explicit exit codes (`0` ok, `1` runtime error, `2` usage error).
- **Patterns to avoid:**
  1. AGPL-3.0 code copying.
  2. Any external cloud fallback / URL exfiltration (`cloud.blood`).
  3. Skipping `.pdf` extensions in `crawl`.
  4. Hardcoding macOS-specific `BuiltInRoots` (`roots.blood` adds 168 KB; on Linux WSL2 system CA roots via OpenSSL/OS work fine).
  5. Relying on browser-spoofed Chrome `User-Agent` — use an honest Apostilando identifier UA and fall back to local drop-folder for sites rejecting automated clients.

---

### 2.3 Deep Dive: `sn41lz/bpdf` (`bpdf` v0.1.0)

- **Repository:** `https://github.com/sn41lz/bpdf`
- **License:** **MIT** (Copyright (c) 2026 Sergi Espí Zamora).
- **Manifest (`package.blood`):**
  ```blood
  Package {
      name: "bpdf"
      entry: "bpdf.main"
      toolchain: "0.0.23"
      caps: [.Fs, .Stdio, .Env]
  }
  ```
- **Minimum requirements:** Blood `0.0.23` and Clang 16+ (macOS 15+ arm64 or Linux x86-64). Built binary is ~799 KB linked only to libc; CI tests on both `macos-15` and `ubuntu-24.04`.
- **Source layout (`src/`):**
  - `object.blood` — PDF object lexer & parser
  - `filters.blood` — stream decompression (`FlateDecode` via `std.compress.deflate` + raw-deflate prefix salvage for truncated streams, `LZWDecode`, `ASCII85Decode`, `ASCIIHexDecode`, `RunLengthDecode`, PNG & TIFF predictors)
  - `document.blood` — xref tables, XRef streams, object streams, hybrid/incremental updates, damaged-xref rebuild scan
  - `encoding.blood`, `font.blood`, `cff.blood` — character-code-to-Unicode decoding & glyph widths
  - `content.blood` — content-stream operator interpreter recording positioned `Span`s (supports Form XObjects & rotated pages)
  - `layout.blood` — groups spans into `Line`s (baseline clustering + `u0` horizontal sort, flags `columns: bool` when gap > `1.5 * em`)
  - `reader.blood` — `PageSet.parse`, `extract`, `markdown`, `plain`, `info`, `search`
  - `render.blood`, `mcp.blood`, `bpdf.blood` — JSON/text rendering, MCP JSON-RPC server, CLI
- **CLI commands:**
  - `bpdf md <file.pdf> [--pages 1-5]` — structured Markdown
  - `bpdf text <file.pdf> [--pages 1-5]` — **plain text preserving original line breaks, form feed (`\f`) between pages** (ideal for regex/line parsers of exam booklets & *gabaritos*!)
  - `bpdf info <file.pdf> [--json]` — metadata, page count, PDF version, file size
  - `bpdf search <file.pdf> <query> [--json]` — case-insensitive page hits & snippets
  - `bpdf mcp` — read-only MCP server over stdio (`pdf_info`, `pdf_to_markdown`, `pdf_extract_text`, `pdf_search`)
- **Can it be used as a Blood package dependency?**
  - **Not cleanly as-is** because `package.blood` pins `toolchain: "0.0.23"`, declares `entry: "bpdf.main"`, and has `caps: [.Fs, .Stdio, .Env]` (no pure `src/lib.blood` boundary). Blood `0.0.25` also introduced breaking changes from `0.0.23 → 0.0.24` (`IoKind.NotPermitted`, enum variants).
  - **Best integration:** Build once as a standalone compiled binary (`bpdf`) and invoke `bpdf text <pdf>` via `std.sys.Process.run(...)` — **or** upgrade/vendor its MIT `src/{object,filters,document,encoding,font,cff,content,layout,reader}.blood` files later if a single binary is required.
- **Portuguese accents / encoding support:**
  - **WinAnsiEncoding (`WIN_HIGH`)**: maps codes `128–255` including full Latin-1 Portuguese set (`ÀÁÂÃÇÈÉÊÌÍÒÓÔÕÙÚ àáâãçèéêìíòóôõùú`).
  - **MacRomanEncoding (`MAC_HIGH`)**, **StandardEncoding (`STD_HIGH`)**, **PDFDocEncoding (`DOC_LOW`/`DOC_HIGH`)**.
  - **`/Differences` glyph name overrides** + **embedded Type 1 and CFF (Type 1C) encodings** (`cff.blood` includes `Aacute`, `Atilde`, `Ccedilla`, `ccedilla`, `eacute`, `ecircumflex`, `otilde`, etc.).
  - **`/ToUnicode` CMap** (`beginbfchar` and `beginbfrange`) + **UTF-16**.
  - *Caveat:* Type0 CID fonts without a `/ToUnicode` map emit `U+FFFD` unless encoding is Unicode; encrypted PDFs (`/Encrypt`) and scanned image-only PDFs (no OCR) are rejected with clear errors.
- **Multi-column handling:**
  - Text is emitted **in PDF draw order** ("That suits most columns, but not every layout"), and spans sharing a baseline are sorted left-to-right (`u0`).
  - **Important for Brazilian *concursos*:** Cebraspe, Cesgranrio, FGV, and FCC exam booklets frequently use **two-column layouts**. Draw order usually keeps column 1 before column 2, but producers that interleave lines horizontally across columns will require an explicit X-coordinate column split pass (where `aligunesv/bpdf`'s exposed `PageSpans` / `x` coordinates or `sn41lz/bpdf`'s `Span.u0`/`v` in a forked/vendored lib become very useful!).

---

### 2.4 Bonus Discovery: `aligunesv/bpdf` (MIT, Blood `0.0.24+`)

Discovered during the ecosystem audit and worth tracking side-by-side with `sn41lz/bpdf`:

- **Repository:** `https://github.com/aligunesv/bpdf`
- **License:** **MIT** (Copyright (c) 2026 bpdf contributors)
- **Blood version:** `0.0.24+` (closer to our installed `0.0.25`; zero external deps, zero `unsafe`).
- **True library API (`src/lib.blood`):**
  ```blood
  pub fn pdf_to_markdown(bytes: [u8]) -> Result<str, PdfError>
  pub fn pdf_to_markdown_with_options(bytes: [u8], opts: ConvertOptions) -> Result<str, PdfError>
  pub fn pdf_to_json(bytes: [u8], opts: ConvertOptions) -> Result<str, PdfError>
  pub fn parse_page_range(spec: str) -> Result<(u64, u64), PdfError>
  ```
- **Notable features:** Classic xref + `/Prev` + `/Type /XRef` + `/Type /ObjStm`, linear fallback scanner, `/FlateDecode` (`std.compress.deflate` + raw deflate fallback), PNG/TIFF predictors, `/ASCIIHexDecode`, `/ASCII85Decode`, recursive Form XObjects, `UTF-16BE`/`UTF-16LE`/`UTF-8`, `PDFDocEncoding`, `WinAnsiEncoding`, `MacRomanEncoding`, `/Differences`, `/ToUnicode` CMap (`beginbfchar`/`beginbfrange`), **aligned X/Y column table detection** (`is_table_aligned` / `is_table_run` — great for *Gabarito Definitivo* grids!), and `--json` block output.
- **Gaps vs `sn41lz/bpdf`:** No `LZWDecode` or `RunLengthDecode`, no embedded CFF font encoding table, no `bpdf text` plain-text CLI flag.
- **Practical takeaway:** Benchmark **both** `sn41lz/bpdf` and `aligunesv/bpdf` against 1 real PDF from each banca (Cebraspe, Cesgranrio, FGV, FCC) once Clang 16+ is installed in WSL2.

---

### 2.5 Why `anomalyco/blood/pkg/pdf` Alone Is Not Enough

`pkg/pdf` in Blood `0.0.25` is MIT, `caps: []`, zero `unsafe`, and great for xref/ObjStm inspection and split/merge. However, its README explicitly states:
- Raw text extraction is **ASCII single-byte only** (`pdftotext -raw` style).
- It **returns `Error.Unsupported`** whenever `Tf` or `gs` selects a **Type0, Type3, embedded, or `/ToUnicode` font** — even if no text follows.
- Nearly every modern Brazilian *concurso* PDF (Word/InDesign/LaTeX/LibreOffice exports) embeds subset TrueType/Type0 fonts with `/ToUnicode` CMaps for Portuguese diacritics. Therefore `pkg/pdf` alone **cannot** extract exam stems from real *Cadernos de Provas*.

---

## 3. WSL2 Blood Toolchain Verification (`Ubuntu-26.04`)

### 3.1 Installation Status

- **Installed user-locally (no `sudo`)** via `curl -fsSL https://blood-lang.org/install.sh | sh`.
- **Exact version:** `blood 0.0.25 (store vintage #e480e909)`
- **Architecture:** `x86_64` (Linux WSL2 `Ubuntu-26.04`)
- **Install path:** `/home/paulo/.blood/toolchains/v0.0.25`
- **PATH note:** Add `export PATH="$HOME/.blood/bin:$PATH"` to shell profile (not currently in default non-interactive PATH).

### 3.2 Directory Layout (`/home/paulo/.blood`)

```text
/home/paulo/.blood/
├── bin/
│   ├── blood -> ../default/blood
│   └── blood-dev -> ../default/blood-dev
├── default -> toolchains/v0.0.25
└── toolchains/
    └── v0.0.25/
        ├── blood
        ├── blood-dev
        ├── LICENSE / THIRD-PARTY-NOTICES.md / UNICODE-LICENSE.txt / README.md
        ├── share/
        │   ├── migrations/   (UPGRADE.md, api-diff.txt, to-0.0.24.blood)
        │   └── skill/        (SKILL.md, std.sig [7086L], pkg.sig [19649L], examples/, references/)
        └── std-store/
            ├── sysroot.k2
            └── k2-std/<hash>/ (std.pack, std.names, std.paths, std.sources, backing.pack, dev-runtime, ...)
```

### 3.3 Compiler & Linker Dependencies

| Tool / Package | Status in `Ubuntu-26.04` | Version |
|---|---|---|
| `clang` / `clang-16+` | **MISSING** | Required by Blood for native builds & native tests |
| `lld` | **MISSING** | Recommended linker paired with `clang` |
| `gcc` | Present | `15.2.0` (`gcc 4:15.2.0-5ubuntu1`) |
| `ld` / `binutils` | Present | `GNU ld 2.46` |
| `libc6-dev` | Present | `2.43-2ubuntu2.8` |
| `libllvm21` | Present | `1:21.1.8-6ubuntu1` (runtime lib only, no `clang`) |
| `libssl-dev` | Present | `3.5.5-1ubuntu3.8` |
| `zlib1g-dev` | Present | `1:1.3.dfsg+really1.3.1-1ubuntu3.2` |
| `libcurl4t64` | Present | `8.18.0-1ubuntu2.9` |
| `curl`, `git`, `tar` | Present | — |

### 3.4 Smoke Test Results (`/tmp/blood-smoke`, deleted after test)

| Command | Exit Code | Result |
|---|---|---|
| `blood new smoke` | `0` | Created `package.blood`, `main.blood`, `AGENTS.md`, `.gitignore`, `.gitattributes` |
| `blood check` | `0` | `ok: check` |
| `blood test --engine vm` | `0` | `ok listed=0 picked=1 executed=1 passed=1 failed=0 skipped=0 refused=0` |
| `blood test` (default native) | `2` | `refused smoke.greets: [lower] rejected emit: could not start clang` (`refused=1`) |
| `blood build` | `1` | `error: native link failed for smoke.main -> smoke` / `could not start clang` |

**Exact error message (native `blood build`):**
```text
error: native link failed for smoke.main -> smoke
link .b2-link-1450-17359402241493947122/out/smoke: could not start clang
hint: `clang` was not found. Blood requires Clang 16+: install via `sudo apt install clang lld` (Debian/Ubuntu; if your distro ships Clang older than 16, install a newer release from https://apt.llvm.org), `sudo dnf install clang lld` (Fedora), or `sudo pacman -S clang lld` (Arch), or set `BLOOD_CC=/path/to/clang`. To run tests without Clang, try `blood test --engine vm`.
```

**Remediation for user (NOT run by this agent because `sudo` is forbidden):**
```bash
sudo apt update && sudo apt install -y clang lld
export PATH="$HOME/.blood/bin:$PATH"
```
*(If running on a pre-Haswell x86-64 CPU, build with `BLOOD_CPU=generic blood build`. Meanwhile, **`blood check`** and **`blood test --engine vm`** already work out of the box with zero `sudo`!)*

---

## 4. Verified Blood `v0.0.25` Quick Reference

Grounded directly in `/home/paulo/.blood/default/share/skill/SKILL.md`, `share/migrations/UPGRADE.md`, and `blood guide packages`.

### 4.1 Core Syntax Rules (Write This, Not That)

| Write | Do NOT Write |
|---|---|
| `pub` / `priv` visibility | bare new items |
| `@derive(Copy)` / `linear struct` | `copy struct` |
| `let i: u64 = 0`; `i += 1` | `let mut` |
| `loop (i: u64 = 0) { ... continue(i + 1) }` | `recur(..)` |
| `provide { std.mem.Arena } { .. }` | `region { .. }` |
| `s.len()`, `v.len()`, `m.len()` | `s.len` |
| `get_view` / `get_cloned` (`get` fails, `[i]` traps) | `v.get(i)?` |
| `std.sys.Stdio.write_out(s)?` (in `Host`) | `std.os.print` |
| `pub fn main() -> u8` (exit code) | `std.os.exit(1)` |
| `std.os.args()[0]` (first CLI arg, not argv0) | `std.os.args()[1]` |
| `.Some(x)`, `.None`, `.Ok(x)`, `.Err(e)` | `Option.Some { value: x }` |
| `f() catch { E { .. } => v }`, `f() ?? v` | `catch { _ => () }` |
| `f(mut x)`, `f(move x)` (dot `mut` is automatic) | `f(x)` for `mut`/`move` |
| `fn f(x: T) -> U needs { S } fails { E }` | `needs`/`fails` before `-> U` |
| `if x is .Some(v)`, `let .Some(v) = x else { return }` | 2-arm `match` returning `bool` |
| `std.u64.MAX`, `fail .BadInput` | `u64::MAX`, `fail MyError.BadInput` |
| `'\n'`, `x + 1`, `[]`, `Map.new()` | `10u8`, `Vec.new<T>()` |
| `x.to_u64()`, `"hi $name (${u.age + 1})"`, `s.push(t)` | `as`, `"$u.age"`, `+` on `str` |
| `for i in 0..n`, `1..=n`; match guard `x if ...` | typed binder / range patterns |
| `xs.filter { x => x.ok }`, `A -> B` | `\|x\|`, `\|A\| -> B` |
| No trailing `;` | trailing `;` |

### 4.2 `package.blood` Manifest & Capability Grants

```blood
Package {
    name: "apostilando_crawler"
    version: "0.1.0"
    toolchain: "0.0.25"
    entry: "apostilando_crawler.main"
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    deps: [
        Dep { name: "regex", source: .Blood }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    test_deps: [
        Dep { name: "verify", source: .Blood }
    ]
    grants: [
        Grant { via: ["http", "schedule"], caps: [.Clock] }
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```
- Valid `caps`: `.Fs`, `.Net`, `.Process`, `.Env`, `.Stdio`, `.Tty`, `.Clock`, `.Random`, `.Db`, `.Scheduler` (`[]` = none; omitted = all).
- Direct deps get `Dep { caps }`; transitive deps need `Grant { via: ["direct_dep", "sub_dep"], caps: [...] }`.
- Note: `blood pkg add http` prints the exact `deps`/`grants` lines, then run `blood pkg lock`.
- Tests live in `*_tests.blood` (`*_spec.blood`, `tests.blood`, or inline `test "..." { ... }`).

### 4.3 Everyday `std` & First-Party Modules

- **Strings (`str` / `std.text`):** `.len()`, `.byte(u64)`, `.is_empty()`, `.starts_with(str)`, `.ends_with(str)`, `.contains(str)`, `.find(str)` / `.find_from(str, u64)` (fails `{ NotFound }`), `mut .push(str)`, `.trim()`, `.split(str)`, `.lines()`, `.replace(str, str)`, `.chars()`, `.floor_char_boundary(u64)`. `std.text.join`, `std.text.show`, `std.text.from_utf8` / `from_utf8_slice` (fails `{ Malformed }`).
- **Bytes (`std.bytes.Bytes`):** `Bytes.new()`, `.with_capacity(u64)`, `.push_byte(u8)`, `.push_str(str)`, `.push_bytes([u8])`, `.push_u64(u64)`, `.to_str()` (fails `{ Malformed }`), `Bytes.into_vec(move b)`, `std.bytes.of_str(str)`.
- **Collections (prelude):** `Vec<T>`, `Map<K,V>`, `Set<T>`, plus `std.OrderedMap<K,V>`.
- **Numbers (`std.num`):** `parse_u64`, `parse_i64`, `parse_f64`, `min`, `max`, `clamp`.
- **Filesystem (`std.sys.Fs`):** `read_text(str)`, `read(str) -> Vec<u8>`, `write(str, Vec<u8>)`, `std.sys.write_text(str, str)`, `std.sys.Fs.write_atomic(...)`, `list(str)`, `exists(str)`, `make_dir_all(str)`. Test double: `provide { std.sys.MemFs }`.
- **Process / Env / Stdio:** `std.sys.Stdio.write_out([u8])` / `.eprintln(str)`, `std.sys.Env.var(str) -> Option<str>`, `std.sys.Process.run(std.sys.command(str)) -> std.sys.Output` (fails `{ std.sys.IoError, std.sys.Nonzero }`), `std.os.args() -> Vec<str>`.
- **JSON (`std.json`):** `@derive(std.Json)`, `@std.Json(omit_empty)`, `std.json.encode(x)`, `std.json.decode<T>(s)` (fails `{ std.json.Bad }`), `format_pretty_with`, `Cursor.new([u8])`, `push_str_with`.
- **First-party packages (`source: .Blood`):** `pkg/http` (`http.Client`, `http.Client.Host`, `http.Client.Stub`), `pkg/regex` (`Matcher`, `Scanner`, `pike`, `compile_pcre`), `pkg/html` (`decode_entities`), `pkg/xml`, `pkg/md`, `pkg/csv`, `pkg/toml`, `pkg/pdf`, `pkg/tls` (TLS 1.3 only, unaudited).

### 4.4 Workflow Commands

```bash
blood check                          # typecheck & ownership (works now in WSL2 without clang!)
blood test --engine vm               # run tests in VM (works now in WSL2 without clang!)
blood test                           # native tests (requires clang 16+)
blood lint [--fix]                   # soundness, style & dead-code lints
blood build -o apostilando-crawler   # optimized native binary (requires clang 16+)
blood rewrite --to 0.0.24 --from 0.0.23   # migration helper if adapting 0.0.23 code (e.g. bpdf)
```

---

## 5. Recommended Architecture: `tools/apostilando-crawler/`

### 5.1 Reuse vs. Build Decision

| Concern | Decision | Rationale |
|---|---|---|
| **PDF → Text extraction** | **Reuse behind `PdfExtractor` service** (`sn41lz/bpdf` CLI `bpdf text` first; evaluate `aligunesv/bpdf` library `src/lib.blood` side-by-side) | Both are MIT and decode FlateDecode, `/ToUnicode` CMaps, WinAnsi/MacRoman/PDFDocEncoding, and Portuguese accents — unlike `pkg/pdf` which rejects Type0/`/ToUnicode`. Abstracting behind `service PdfExtractor` lets tests run pure in-memory under `blood test --engine vm`! |
| **HTTP downloading** | **Build small MIT fetcher** on `pkg/http` + clean-room `Guarded` SSRF layer (inspired by `fcb`) **+ mandatory `--drop-dir` / `--offline` local PDF mode** | Avoids AGPL-3.0 (`fcb`) and Cloud fallback. Handles Brazilian gov/banca TLS 1.2 or anti-bot failures gracefully via local drop-folder. |
| **Regex / parsing** | **Reuse `pkg/regex`** (`source: .Blood`, `caps: []`) | Pure Blood, zero caps, supports Unicode `\p{L}`, Pike captures, and PCRE fallback if needed. |
| **Exam & Gabarito parsing** | **Build** banca-specific parsers in `tools/apostilando-crawler/src/parsers/` | None exist in the Blood ecosystem. Supports `cebraspe_tf`, `cesgranrio_mc5`, `fgv_mc5`, `fcc_mc5` + *Gabarito Definitivo* matcher (`C`/`E`, `A`–`E`, `ANULADA`). |
| **JSON pack emitter** | **Build** using `@derive(std.Json)` + strict schema validator | Must satisfy `database/seed_packs/pack.schema.json` (`additionalProperties: false`, `origin: "oficial"`, exact option count 2 vs 5, `correctAnswer` enum, field maxLengths). |

### 5.2 Proposed Directory Layout

```text
tools/apostilando-crawler/
├── package.blood                 # Blood 0.0.25 manifest (deps: http, regex; caps explicit)
├── manifest.json                 # Declarative list of official exam/gabarito PDFs + metadata
├── cache/                        # Gitignored downloaded PDFs + SHA-256 sidecars
├── drop/                         # Gitignored manual drop-folder for offline / TLS 1.2 / bot-gated PDFs
├── src/
│   ├── main.blood                # CLI dispatcher: fetch | parse | run | validate
│   ├── manifest.blood            # Manifest structs (@derive(std.Json)) + loader
│   ├── fetcher.blood             # service Web + Guarded SSRF layer + HTTP downloader + drop-folder lookup
│   ├── pdf_extractor.blood       # service PdfExtractor + BpdfCli adapter (`bpdf text`) + Stub for VM tests
│   ├── normalize.blood           # Line cleanup, hyphenation repair, UTF-8/NFC checks, column splitting
│   ├── gabarito.blood            # Gabarito Definitivo table parsers (Cebraspe/Cesgranrio/FGV/FCC + ANULADA)
│   ├── parsers/
│   │   ├── cebraspe_tf.blood     # Certo/Errado (2 options, C/E/ANULADA, 120-item blocks)
│   │   ├── cesgranrio_mc5.blood  # Multiple choice (A–E, 60–70 items, Cesgranrio headers)
│   │   ├── fgv_mc5.blood         # Multiple choice (A–E, FGV Tipo 1/Branca markers)
│   │   └── fcc_mc5.blood         # Multiple choice (A–E, FCC Caderno markers)
│   ├── schema.blood              # Strict pack.schema.json structs + pre-emit invariant validator
│   └── *_tests.blood             # Pure VM-runnable tests using MemFs, http.Client.Stub & PdfExtractor.Stub
```

### 5.3 CLI Interface

```bash
# 1. Fetch official public PDFs listed in manifest.json (skips files already in --drop-dir / cache)
apostilando-crawler fetch \
  --manifest tools/apostilando-crawler/manifest.json \
  --cache tools/apostilando-crawler/cache \
  --drop-dir tools/apostilando-crawler/drop \
  [--only <exam-id>]

# 2. Parse local PDFs (caderno + gabarito definitivo) into a verified pack JSON
apostilando-crawler parse \
  --manifest tools/apostilando-crawler/manifest.json \
  --drop-dir tools/apostilando-crawler/drop \
  --bpdf-bin bpdf \
  --out database/seed_packs/<pack>.json \
  [--only <exam-id>] [--dry-run]

# 3. End-to-end fetch (with drop-dir precedence) + parse + validate + emit
apostilando-crawler run \
  --manifest tools/apostilando-crawler/manifest.json \
  --out database/seed_packs/<pack>.json \
  [--offline] [--dry-run] [--bpdf-bin bpdf]
```

**Exit codes:** `0` success, `1` fetch/PDF/schema validation failure, `2` invalid CLI arguments.

### 5.4 `manifest.json` Contract & `pack.schema.json` Alignment

Each manifest entry supplies the immutable metadata that `pack.schema.json` requires (and PDFs often abbreviate or vary):

```json
{
  "pack_id": "bnb-oficial-2024",
  "exams": [
    {
      "id": "bnb-2024-analista-bancario",
      "organ": "Banco do Nordeste",
      "cargo": "analista_bancario",
      "cargoLabel": "Analista Bancário 1 (Nível Médio)",
      "year": 2024,
      "banca": "Cesgranrio",
      "editalCode": "Edital nº 01/2024",
      "parser": "cesgranrio_mc5",
      "questionFormat": "multiple_choice_5",
      "totalQuestions": 60,
      "examPdf": {
        "url": "https://example.gov.br/public/bnb-2024-prova.pdf",
        "localFile": "bnb-2024-prova.pdf",
        "sha256": null
      },
      "gabaritoPdf": {
        "url": "https://example.gov.br/public/bnb-2024-gabarito-definitivo.pdf",
        "localFile": "bnb-2024-gabarito-definitivo.pdf",
        "sha256": null
      },
      "cadernoVariant": "Tipo 1"
    }
  ]
}
```

Pre-emit validation guarantees exact conformance with `database/seed_packs/pack.schema.json`:
- `origin`: always `"oficial"` (never `"modelo_referencia"`).
- `cargo`: enum `analista_bancario | analista_sistemas | bcb_auditor_economia | bcb_auditor_ti | bcb_tecnico`.
- `questionFormat == "true_false"` → **exactly 2 options** (`C` / `E`), `correctAnswer` in `C | E | ANULADA`, `isAnnulled: true` iff `ANULADA`.
- `questionFormat == "multiple_choice_5"` → **exactly 5 options** (`A`–`E`), `correctAnswer` in `A | B | C | D | E | ANULADA`.
- Bounds: `stem` `1..5000` chars, option `text` `1..1000` chars, `number` `1..300`, `totalQuestions` matches parsed count (emit warning/error on mismatch rather than silently dropping items).
- `additionalProperties: false` strictly respected — no crawler metadata leaked into pack objects.

---

## 6. Security & Legal Constraints

1. **Public documents only:** Only fetch officially published, publicly accessible *Cadernos de Provas* and *Gabaritos Definitivos* (e.g., official banca/organ sites and public archives). **Never** bypass CAPTCHAs, WAF challenges, paywalls, or login walls.
2. **Blood TLS is pre-alpha & unaudited:** Per `blood-lang.org` and `anomalyco/blood/pkg/tls/README.md`, Blood's TLS 1.3 stack has had **no security audit** and is not for production secrets. Never send cookies, API keys, passwords, or private URLs over Blood HTTP/TLS.
3. **Mandatory local PDF drop-folder fallback (`--offline` / `--drop-dir`):** Because Blood `pkg/tls` is TLS 1.3-only and Brazilian government/banca sites frequently run TLS 1.2 or anti-bot checks, users can always place legitimately downloaded public PDFs into `tools/apostilando-crawler/drop/` and run `apostilando-crawler parse` / `run --offline`.
4. **No third-party cloud exfiltration:** Do **not** integrate Firecrawl Cloud or any remote scraping API fallback.
5. **SSRF & input hardening:**
   - Only allow `http://` and `https://` schemes; block credentials-in-URL.
   - Apply a `Guarded` `http.HostLookup` layer refusing loopback, private, link-local, and cloud metadata IPs (`169.254.0.0/16`, `100.100.100.200`, `fe80::/10`, and IPv4-mapped IPv6 forms) on every redirect hop.
   - Enforce request timeouts, `HOPS_MAX = 10`, `MAX_BODY = 32 MiB`, `%PDF-` magic-header validation before writing, optional SHA-256 verification, and atomic file writes (`write_atomic`).
6. **License hygiene:** All reused Blood PDF libraries (`sn41lz/bpdf`, `aligunesv/bpdf`) and official `anomalyco/blood` packages are **MIT**. Do **not** copy code from **AGPL-3.0** `kllymx/firecrawl-blood`.
7. **Text-normalization caveat:** Keep raw extracted PDF text strictly separate from final published packs; flag any question containing `U+FFFD` replacement chars, missing options, or truncated stems (`> 5000` chars) for curator review before importing into Apostilando.

---

## 7. Next Steps for Implementation Workers

1. **User prerequisite (for native builds & `bpdf`):** Install Clang 16+ & LLD in WSL2 (`sudo apt update && sudo apt install -y clang lld`) and add `export PATH="$HOME/.blood/bin:$PATH"`.
2. **Real-PDF benchmark:** Once Clang is available, build both `sn41lz/bpdf` and `aligunesv/bpdf` and test extraction quality (Portuguese accents, two-column order, *gabarito* grid) against 1 sample PDF each from Cebraspe, Cesgranrio, FGV, and FCC.
3. **Scaffold `tools/apostilando-crawler/`:** Start with `package.blood`, `schema.blood`, `gabarito.blood`, and banca parsers — all testable immediately via `blood check` and `blood test --engine vm` even before Clang is installed!
4. **Add `fetcher.blood` + `BpdfCli` adapter:** Wire `http.Client` (with `Guarded` SSRF layer) and `--drop-dir` fallback, then validate emitted packs against `database/seed_packs/pack.schema.json`.

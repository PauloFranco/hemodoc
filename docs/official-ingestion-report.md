# Official PDF Ingestion Report (Blood Phase 3)

**Date:** 2026-12-28  
**Branch:** `PauloFranco/blood-live-ingestion`  
**Toolchain:** Blood `0.0.25` (store vintage `#e480e909`), `clang 21.1.8`, `lld 21.1.8`, MIT `sn41lz/bpdf` (built natively in WSL2 with `BLOOD_TOOLCHAIN=local`)  
**Output directory:** `database/seed_packs/oficial/*.json` (`origin: "oficial"`)

## Executive Summary

- **Manifest exams evaluated:** 15 (5 BNB, 10 BCB)
- **Official PDFs fetched via `HttpTransport.CurlCli`:** 49/49 public PDFs downloaded cleanly into gitignored `tools/apostilando-crawler/inbox/` (6.2 MB; `errors=0`, `manual_skipped=1`)
- **PDFs extracted cleanly via MIT `sn41lz/bpdf`:** 46/49 (all 3 failures are legacy FCC 2006 PDF 1.3 owner-encrypted files)
- **Verified JSON packs emitted:** **12 / 12 unencrypted exams** (`1,319 / 1,330` questions = **99.2%** official coverage)
  - **BNB (4 packs):** `440 / 440` questions (**100.0%**)
  - **BCB (8 packs):** `879 / 890` questions (**98.8%**)
- **Total annulled questions (`isAnnulled: true`, `correctAnswer: "ANULADA"`):** 37
- **Taxonomy classification:** `597` canonical seed-catalog matches (`45.3%`) + `722` organ-scoped official fallback mappings (`54.7%`), with all fallback topics & question models emitted directly inside each pack
- **Encoding & structural integrity:** `0` `U+FFFD` replacement characters, `0` malformed option lists, `0` empty options (`3` image/formula-only options use honest placeholder `[ver imagem/fórmula no caderno oficial]`), `0` stems `< 15` chars, `0` duplicate question numbers
- **Apostilando dry-run validation (`artisan apostilando:import-pack <file> --dry-run`):** **12 / 12 PASSED** (exit `0`, `0` errors)

## Per-Exam Audit Table (All 15 Manifest Exams)

| `examId` | Organ | Banca | Year | Format | Official Expected | Catalog Count | Extracted | Annulled | Matched Gabarito | Canonical | Fallback | Topics / Models Emitted | `dry-run` Status | Notes |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: | --- | --- |
| `bnb-2024-analista-bancario` | BNB | Cesgranrio | 2024 | `multiple_choice_5` | 60 | 60 | — | — | — | — | — | — | Skipped (manual) | `manual_download_required`: Cesgranrio Angular SPA has no static public PDF URLs |
| `bnb-2022-analista-sistemas` | BNB | Cebraspe | 2022 | `true_false` | 120 | 120 | **120** | 5 | 120/120 | 43 | 77 | 3 / 3 | **PASS** | Split booklets (`CG1` + `Perfil 1`); 100.0% |
| `bnb-2018-analista-bancario` | BNB | Cebraspe | 2018 | `true_false` | 120 | 120 | **120** | 4 | 120/120 | 26 | 94 | 2 / 2 | **PASS** | Single booklet; 100.0% |
| `bnb-2018-analista-sistemas` | BNB | Cebraspe | 2018 | `true_false` | 120 | 120 | **120** | 1 | 120/120 | 41 | 79 | 3 / 3 | **PASS** | Split booklets (`CB1` + `Específicos`); 100.0%; Q19 stem 4,065 chars (full stimulus text) |
| `bnb-2014-analista-bancario` | BNB | FGV | 2014 | `multiple_choice_5` | 80 | 60 | **80** | 2 | 80/80 | 22 | 58 | 4 / 4 | **PASS** | **+20 delta vs starter catalog** (true official FGV Tipo 1 booklet has 80 Qs); 2 image/formula-option placeholders |
| `bcb-2024-analista-economia` | BCB | Cebraspe | 2024 | `true_false` | 120 | 120 | **120** | 5 | 120/120 | 102 | 18 | 2 / 2 | **PASS** | Split booklets (`CB1` + `Específicos`); 100.0% |
| `bcb-2024-analista-ti` | BCB | Cebraspe | 2024 | `true_false` | 120 | 120 | **120** | 7 | 120/120 | 59 | 61 | 2 / 2 | **PASS** | Split booklets (`CB1` + `Específicos`); 100.0% |
| `bcb-2013-analista-economia` | BCB | Cebraspe | 2013 | `true_false` | 120 | 120 | **120** | 3 | 120/120 | 55 | 65 | 1 / 1 | **PASS** | Split booklets (`CB` + `Área 2`); 100.0% |
| `bcb-2013-analista-ti` | BCB | Cebraspe | 2013 | `true_false` | 120 | 120 | **120** | 8 | 120/120 | 30 | 90 | 1 / 1 | **PASS** | Split booklets (`CB` + `Área 1`); 100.0% |
| `bcb-2013-tecnico` | BCB | Cebraspe | 2013 | `true_false` | 120 | 120 | **120** | 2 | 120/120 | 57 | 63 | 2 / 2 | **PASS** | Split booklets (`CB` + `Área 1`); 100.0% |
| `bcb-2010-analista-economia` | BCB | Cesgranrio | 2010 | `multiple_choice_5` | 105 | 60 | **103** | 0 | 103/103 | 75 | 28 | 2 / 2 | **PASS** | **+45 delta vs starter catalog** (`60 CG + 45 Esp`, `ÁREA 2`); missing Q25, Q76 (98.1%) |
| `bcb-2010-analista-ti` | BCB | Cesgranrio | 2010 | `multiple_choice_5` | 105 | 60 | **100** | 0 | 100/100 | 60 | 40 | 2 / 2 | **PASS** | **+45 delta vs starter catalog** (`60 CG + 45 Esp`, `ÁREA 1`); missing Q25, Q63, Q100, Q104, Q105 (95.2%); 1 UML diagram placeholder (Q96) |
| `bcb-2010-tecnico` | BCB | Cesgranrio | 2010 | `multiple_choice_5` | 80 | 80 | **76** | 0 | 76/76 | 27 | 49 | 2 / 2 | **PASS** | Combined prova + split gabarito (`Gabarito 1 Verde`); missing Q42, Q44, Q48, Q72 (95.0%) |
| `bcb-2006-analista-economia` | BCB | FCC | 2006 | `multiple_choice_5` | 110 | 80 | — | — | — | — | — | — | Skipped (encrypted) | **+30 delta vs starter catalog** (`50 CB + 60 Esp`); legacy PDF 1.3 RC4 40-bit owner restriction rejected by `sn41lz/bpdf` |
| `bcb-2006-tecnico` | BCB | FCC | 2006 | `multiple_choice_5` | 60 | 60 | — | — | — | — | — | — | Skipped (encrypted) | `30 CB + 30 Esp`; legacy PDF 1.3 RC4 40-bit owner restriction rejected by `sn41lz/bpdf` |

**Totals across 12 emitted packs:** `1,319` extracted questions (`440` BNB + `879` BCB), `37` annulled, `1,319/1,319` paired with official *gabarito definitivo*, `597` canonical + `722` organ-scoped fallback.

## Skipped Exams & Technical Reasons

1. **`bnb-2024-analista-bancario` (Cesgranrio, 2024):**
   - Status: `manual_download_required` in `manifest.json`.
   - Reason: Cesgranrio serves the 2024 BNB portal behind an Angular SPA without stable direct PDF URLs. Once downloaded manually into `tools/apostilando-crawler/inbox/bnb-2024-analista-bancario-{prova,gabarito}.pdf`, running `apostilando-crawler parse --exam bnb-2024-analista-bancario --offline` will ingest it.
2. **`bcb-2006-analista-economia` & `bcb-2006-tecnico` (FCC, 2006):**
   - Status: skipped cleanly (no broken packs emitted).
   - Reason: All 3 FCC 2006 *caderno de prova* PDFs contain a legacy PDF 1.3 RC4 40-bit owner-restriction `/Encrypt` dictionary (`/Filter /Standard /V 1 /R 2 /P -60`). MIT `sn41lz/bpdf` exits non-zero with `bpdf: the PDF is encrypted; bpdf does not support encrypted files`. No `qpdf`/`pdftotext`/`mutool`/`gs` binaries are installed in the WSL2 environment. Note that official question counts are `110` (`50 + 60`, vs `80` in starter catalog) and `60` (`30 + 30`).

## Real-PDF Fixes Applied During Ingestion

1. **`sn41lz/bpdf` native build on Blood `0.0.25`:**
   - `sn41lz/bpdf` pins `toolchain: "0.0.23"` in its `package.blood`; compiling with `BLOOD_TOOLCHAIN=local blood build --release -o "$HOME/.local/bin/bpdf"` succeeded cleanly with zero source modifications.
2. **Gabarito parsers (`gabarito.blood`):**
   - Added support for Cebraspe concatenated single-digit number/answer runs (`23456789` → `2..9`, `EXEEEE`, trailing `0`/`0000` padding) and disabled inline pair fallback after grid detection.
   - Added Cesgranrio `ÁREA 1..6` section scoping, multi-line `GABARITO 1\nVERDE` headers, spaced-hyphen pairs (`1 - D`), and `Anul` → `ANULADA`.
3. **Cebraspe parser (`parser_cebraspe.blood`):**
   - Tightened `is_texto_passage_header` to require uppercase leading `'T'` and reject trailing sentence punctuation (`.`, `,`, `;`) so wrapped lines like `texto CB1A1-I.` never re-enter passage mode.
   - Removed overly broad lowercase word exclusions in `match_item_start` (recovering items like `4 De acordo...` and `5 A substituição...`), excluded em-dash/en-dash/ellipsis dialogue starts, and allowed exact sequential `last_item_num + 1` items starting with math/lowercase tokens (`27 = 1 = 0,2.`, `28 segue uma distribuição...`).
   - Tightened `is_plausible_item_num` max step from `+3` to `+2` to avoid matching reading-passage line numbers (`1, 4, 7, 10...`).
4. **Multiple-choice parser (`parser_mc5.blood`):**
   - Normalized Cesgranrio's line-reference replacement glyph (`(\ufffd.` → `(ℓ.`), eliminating all `U+FFFD` characters across BCB 2010 packs.
   - Allowed bare `(A)`..`(E)` option lines (`len >= 3`) with honest placeholder `[ver imagem/fórmula no caderno oficial]` when an option contains only a vector diagram/formula.
   - Added `find_inline_option_marker` to split multi-column lines like `(A) readaptação. (B) transferência.` and `(A) (B)`.
   - Allowed real questions to replace accidental bare reading-passage line numbers (`20`, `25`, `30`, `35`, `60`) when `active_stem` contains only digits/spaces.
   - Added split-booklet support (`parse_mc5_split_exam`) and combined-prova + split-gabarito merging for BCB 2010.
5. **Canonical & fallback classifier (`classifier.blood`):**
   - Fixed trailing empty-string match bug in `has_any` and replaced ambiguous short substrings (`"STR"`, `"DRE"`, `"REST"`, `"SOLID"`) with spaced/full tokens (`" STR "`, `" DRE "`, `"RESTFUL"`, `"SOLID "`).
   - Added Portuguese `TEXTO CB1`/`TEXTO CG1` detection before track fallback, English stem verification (`looks_english`) to guard against out-of-order section headers, and TI stem priority for `bcb_auditor_ti`.
   - Note on PDF column ordering: in `bcb-2010-analista-economia` Q53 (`Gabriel brinca com 24 moedas...`), `bpdf text` emitted the English reading heading immediately before the math question; `classifier.blood` correctly prevented labeling it `Língua Inglesa` and routed it to `bcb-eco-geral-oficial` with the official answer `D` intact.

## Emitted Fallback Topics & Question Models

All fallback IDs are organ-scoped and emitted directly inside each pack's `topics` and `question_models` arrays so Firestore rules (`exists(.../topics/$(topicId))` and `question_models/$(questionModelId)`) pass cleanly:

| Topic ID | Topic Name | Model ID | Model Name |
| --- | --- | --- | --- |
| `bnb-geral-oficial` | Conhecimentos Gerais (BNB Oficial) | `mod-bnb-geral-oficial` | Questão Oficial BNB |
| `bnb-lp-geral-oficial` | Interpretação e Gramática (BNB Oficial) | `mod-bnb-lp-geral-oficial` | Compreensão e Análise Linguística (BNB Oficial) |
| `bnb-mat-geral-oficial` | Matemática e Raciocínio Lógico (BNB Oficial) | `mod-bnb-mat-geral-oficial` | Problemas Quantitativos e Lógicos (BNB Oficial) |
| `bnb-cb-geral-oficial` | Conhecimentos Bancários (BNB Oficial) | `mod-bnb-cb-geral-oficial` | Produtos, Serviços e Normas Bancárias (BNB Oficial) |
| `bnb-ti-geral-oficial` | Sistemas e Tecnologia da Informação (BNB Oficial) | `mod-bnb-ti-geral-oficial` | Conhecimentos Específicos de TI (BNB Oficial) |
| `bcb-lp-geral-oficial` | Compreensão e Análise Textual (BCB Oficial) | `mod-bcb-lp-geral-oficial` | Interpretação Textual BCB Oficial |
| `bcb-eco-geral-oficial` | Economia e Finanças (BCB Oficial) | `mod-bcb-eco-geral-oficial` | Questão Oficial BCB Economia e Finanças |
| `bcb-ti-geral-oficial` | Tecnologia da Informação (BCB Oficial) | `mod-bcb-ti-geral-oficial` | Questão Oficial BCB Tecnologia da Informação |
| `bcb-tec-geral-oficial` | Gestão e Suporte Administrativo (BCB Oficial) | `mod-bcb-tec-geral-oficial` | Questão Oficial BCB Técnico |

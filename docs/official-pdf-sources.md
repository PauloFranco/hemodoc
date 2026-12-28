# Official BNB & BCB Exam PDF Sources & Banca Parser Specification

Verified on **2026-12-28** for the Apostilando ingestion crawler (`tools/apostilando-crawler/`), targeting `origin: "oficial"` JSON packs conforming to `database/seed_packs/pack.schema.json`.

- **Total historical exams in catalog:** 15 (5 BNB + 10 BCB)
- **Verified (both Prova & Gabarito Definitivo PDFs HTTP 200/206 + `application/pdf` + `%PDF-`):** **14**
- **Partial:** **0**
- **Manual download required:** **1** (`bnb-2024-analista-bancario`)

> **Catalog ID Verification Note:** All `examId` values match `app/Services/BnbCatalogSeedData.php` and `app/Services/BcbCatalogSeedData.php` exactly. In particular, the 4th BNB exam in the catalog is **`bnb-2018-analista-sistemas`** (Cebraspe, 2018, 120 items C/E), not `bnb-2014-analista-sistemas`.

---

## 1. Historical Exam Verification Summary

All verified URLs were checked via HTTP `Range: bytes=0-1023` GET confirming `HTTP 200` or `206`, `Content-Type: application/pdf`, and `%PDF-` magic bytes. No PDF binaries are committed to Git.

| # | `examId` | Banca | Year | Format (Catalog) | Status | Primary Prova PDF (HTTP / Type / Size) | Primary Gabarito PDF (HTTP / Type / Size) | Catalog vs Official Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | `bnb-2024-analista-bancario` | Cesgranrio | 2024 | MC5 (60) | `manual_download_required` | — | — | Edital PDF verified (`HTTP 200`, `417,154 B`, confirms 60q A–E). Cesgranrio portal (`portal/avaliacoes/10`) is an Angular SPA with no direct static PDF links. |
| 2 | `bnb-2022-analista-sistemas` | Cebraspe | 2022 | C/E (120) | `verified` | `206` / `application/pdf` / `148,086 B` | `206` / `application/pdf` / `46,444 B` | Split booklet: CG1 (1–50) + Perfil 1 Dev (51–120). Perfil 2 Infra/Seg also listed in `supplementalFiles`. |
| 3 | `bnb-2018-analista-bancario` | Cebraspe | 2018 | C/E (120) | `verified` | `206` / `application/pdf` / `104,715 B` | `206` / `application/pdf` / `108,479 B` | Single combined booklet (1–120). Official mirror on `bnb.gov.br` (`HTTP 200`, `98,204 B`). |
| 4 | `bnb-2018-analista-sistemas` | Cebraspe | 2018 | C/E (120) | `verified` | `206` / `application/pdf` / `140,631 B` | `206` / `application/pdf` / `108,753 B` | Split booklet: CB1 (1–50) + Específicos (51–120). |
| 5 | `bnb-2014-analista-bancario` | FGV | 2014 | MC5 (60) | `verified` | `206` / `application/pdf` / `788,779 B` | `206` / `application/pdf` / `58,028 B` | **Mismatch:** official Tipo 1 Branca PDF has **80** questions (1–80), catalog lists 60. |
| 6 | `bcb-2024-analista-economia` | Cebraspe | 2024 | C/E (120) | `verified` | `206` / `application/pdf` / `172,676 B` | `206` / `application/pdf` / `207,613 B` | Split booklet: CB1 (1–50) + Cargo 1 Eco/Fin (51–120). Printed edital: `Edital nº 8 – BCB, de 29/05/2024`. |
| 7 | `bcb-2024-analista-ti` | Cebraspe | 2024 | C/E (120) | `verified` | `206` / `application/pdf` / `82,838 B` | `206` / `application/pdf` / `208,686 B` | Split booklet: shared CB1 (1–50) + Cargo 2 TI (51–120). Printed edital: `Edital nº 8 – BCB, de 29/05/2024`. |
| 8 | `bcb-2013-analista-economia` | Cebraspe | 2013 | C/E (120) | `verified` | `206` / `application/pdf` / `85,290 B` | `206` / `application/pdf` / `79,627 B` | Split booklet: CB2 (1–50) + Área 3 Política Econômica (51–120). |
| 9 | `bcb-2013-analista-ti` | Cebraspe | 2013 | C/E (120) | `verified` | `206` / `application/pdf` / `85,553 B` | `206` / `application/pdf` / `79,289 B` | Split booklet: CB1 (1–50) + Área 1 Sistemas (51–120). |
| 10 | `bcb-2013-tecnico` | Cebraspe | 2013 | C/E (120) | `verified` | `206` / `application/pdf` / `68,078 B` | `206` / `application/pdf` / `88,585 B` | Split booklet: CB4 (1–60) + Área 1 Suporte Adm (61–120). |
| 11 | `bcb-2010-analista-economia` | Cesgranrio | 2010 | MC5 (60) | `verified` | `206` / `application/pdf` / `112,618 B` | `206` / `application/pdf` / `87,000 B` | **Mismatch:** official Área 2 exam has **60 CG (manhã) + 45 Esp (tarde) = 105** questions, catalog lists 60. |
| 12 | `bcb-2010-analista-ti` | Cesgranrio | 2010 | MC5 (60) | `verified` | `206` / `application/pdf` / `151,136 B` | `206` / `application/pdf` / `87,000 B` | **Mismatch:** official Área 1 exam has **60 CG (manhã) + 45 Esp (tarde) = 105** questions, catalog lists 60. |
| 13 | `bcb-2010-tecnico` | Cesgranrio | 2010 | MC5 (80) | `verified` | `206` / `application/pdf` / `361,116 B` | `206` / `application/pdf` / `18,570 B` | Combined booklet (Prova 1 Área 1, Gabarito 1 Verde): 40 CG + 40 Esp = 80. Matches catalog. |
| 14 | `bcb-2006-analista-economia` | FCC | 2006 | MC5 (80) | `verified` | `206` / `application/pdf` / `129,993 B` | `206` / `application/pdf` / `2,975 B` | **Mismatch:** official Área 3 Edital nº 1/2005 specifies **50 CG (manhã) + 60 Esp (tarde) = 110** questions, catalog lists 80. |
| 15 | `bcb-2006-tecnico` | FCC | 2006 | MC5 (60) | `verified` | `206` / `application/pdf` / `145,859 B` | `206` / `application/pdf` / `2,981 B` | Morning booklet Tipo 001: 30 CG + 30 Esp = 60. Matches catalog. |

### Exact Verified URLs by Exam

#### 1. `bnb-2024-analista-bancario` (`manual_download_required`)
- Official Cesgranrio SPA: `https://concursos.cesgranrio.org.br/portal/avaliacoes/10` (`HTTP 200`, Angular `<app-root>`, 4,349 B, no static PDFs)
- Official Cesgranrio summary page: `https://www.cesgranrio.org.br/concurso/banco-do-nordeste-bnb-01-2024/` (`HTTP 200`, resultado final only)
- Official BNB portal: `https://www.bnb.gov.br/acesso-a-informacao/empregados/concurso-publico-de-2024` (`HTTP 200`, 0 PDF hrefs)
- Official Edital nº 1/2024 PDF (verified reference only, not exam): `https://www.bnb.gov.br/documents/45807/5758094/Edital+n%C2%BA+1+-+Abertura+de+concurso+p%C3%BAblico+2024.pdf` (`HTTP 200`, `417,154 B`)

#### 2. `bnb-2022-analista-sistemas` (`verified`)
- Específicos Perfil 1 Prova: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/772_BNB_001_01.PDF` (`148,086 B`)
- Específicos Perfil 1 Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/GAB_DEFINITIVO_772_BNB_001_01.PDF` (`46,444 B`)
- Conhecimentos Gerais (1–50) Prova: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/772_BNB_CG1_01.PDF` (`80,613 B`)
- Conhecimentos Gerais (1–50) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/GAB_DEFINITIVO_772_BNB_CG1_01.PDF` (`46,698 B`)
- Específicos Perfil 2 (Infra/Seg) Prova: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/772_BNB_002_01.PDF` (`190,561 B`)
- Específicos Perfil 2 (Infra/Seg) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_22/arquivos/GAB_DEFINITIVO_772_BNB_002_01.PDF` (`46,490 B`)

#### 3. `bnb-2018-analista-bancario` (`verified`)
- Prova (1–120): `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/MATRIZ_424_BNB002__PAG_6.PDF` (`104,715 B`)
- Official BNB mirror (Prova): `https://www.bnb.gov.br/documents/45807/73822/Prova+objetiva+Analista+Banc%C3%A1rio+1+2018.pdf/7ff9f11f-829f-6471-7fd1-14f773df8a8b?version=` (`98,204 B`)
- Gabarito Definitivo (1–120): `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/GAB_DEFINITIVO_424_BNB_002_00_MATRIZ.PDF` (`108,479 B`)

#### 4. `bnb-2018-analista-sistemas` (`verified`)
- Específicos (51–120) Prova: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/MATRIZ_424_BNB001__PAG_5.PDF` (`140,631 B`)
- Específicos (51–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/GAB_DEFINITIVO_424_BNB_001_00_MATRIZ.PDF` (`108,753 B`)
- Básicos CB1 (1–50) Prova: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/MATRIZ_424_BNBCB1__PAG_4.PDF` (`82,137 B`)
- Básicos CB1 (1–50) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BANCO_DO_NORDESTE_18/arquivos/GAB_DEFINITIVO_424_BNB_CB1_00_MATRIZ.PDF` (`108,564 B`)

#### 5. `bnb-2014-analista-bancario` (`verified`)
- Source page: `https://conhecimento.fgv.br/concursos/bancodonordeste`
- Prova Tipo 1 – Branca: `https://conhecimento.fgv.br/sites/default/files/concursos/analista_bancario_1_ab1001_tipo_1.pdf` (`788,779 B`)
- Gabarito Definitivo (Tipos 1–4): `https://conhecimento.fgv.br/sites/default/files/concursos/bnb14_gabarito_definitivo.pdf` (`58,028 B`)

#### 6. `bcb-2024-analista-economia` (`verified`)
- Source page: `https://www.cebraspe.org.br/concursos/bcb_24` (JS SPA; PDFs hosted directly on `cdn.cebraspe.org.br`)
- Específicos Cargo 1 (51–120) Prova: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/959_BCB_001_01.PDF` (`172,676 B`)
- Específicos Cargo 1 (51–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/GAB_DEFINITIVO_959_BCB_001_01.PDF` (`207,613 B`)
- Básicos CB1 (1–50) Prova: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/959_BCB_CB1_01.PDF` (`253,527 B`)
- Básicos CB1 (1–50) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/GAB_DEFINITIVO_959_BCB_CB1_01.PDF` (`207,632 B`)

#### 7. `bcb-2024-analista-ti` (`verified`)
- Específicos Cargo 2 (51–120) Prova: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/959_BCB_002_01.PDF` (`82,838 B`)
- Específicos Cargo 2 (51–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/bcb_24/arquivos/GAB_DEFINITIVO_959_BCB_002_01.PDF` (`208,686 B`)
- Shares CB1 Básicos (1–50) Prova & Gabarito Definitivo with `bcb-2024-analista-economia`.

#### 8. `bcb-2013-analista-economia` (`verified`)
- Source page: `https://www.bcb.gov.br/acessoinformacao/analistatecnico2013?ano=2013`
- Específicos Área 3 (51–120) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_003_07.pdf` (`85,290 B`)
- Específicos Área 3 (51–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_003_07.PDF` (`79,627 B`)
- Básicos CB2 (1–50) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_CB2_01.pdf` (`252,640 B`)
- Básicos CB2 (1–50) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_CB2_01.PDF` (`80,326 B`)

#### 9. `bcb-2013-analista-ti` (`verified`)
- Específicos Área 1 (51–120) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_001_01.pdf` (`85,553 B`)
- Específicos Área 1 (51–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_001_01.PDF` (`79,289 B`)
- Básicos CB1 (1–50) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_CB1_01.pdf` (`217,620 B`)
- Básicos CB1 (1–50) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_CB1_01.PDF` (`80,035 B`)

#### 10. `bcb-2013-tecnico` (`verified`)
- Específicos Área 1 (61–120) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_007_20.pdf` (`68,078 B`)
- Específicos Área 1 (61–120) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_007_20.PDF` (`88,585 B`)
- Básicos CB4 (1–60) Prova: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/BACEN13_CB4_01.pdf` (`287,352 B`)
- Básicos CB4 (1–60) Gabarito Definitivo: `https://cdn.cebraspe.org.br/concursos/BACEN_13_ANALISTA_TECNICO/arquivos/Gab_definitivo_BACEN13_CB4_01.PDF` (`89,747 B`)

#### 11. `bcb-2010-analista-economia` (`verified`)
- Source page: `https://www.bcb.gov.br/htms/concursos/analista2009/analista2009.asp?frame=1`
- Prova 4 Área 2 Específicos (Tarde): `https://www.bcb.gov.br/htms/concursos/analista2009/Prova_4_Analista_Area_2_Conhecimentos_Especificos_Tarde.pdf` (`112,618 B`)
- Prova 4 Área 2 Gerais & Discursiva (Manhã): `https://www.bcb.gov.br/htms/concursos/analista2009/Prova_4_Analista_Area_2_Conhecimentos_Gerais_e_Discursiva_Manha.pdf` (`131,278 B`)
- Gabarito Específicos (Todas as Áreas, Tarde): `https://www.bcb.gov.br/htms/concursos/analista2009/Gabarito_Analista_Todas_as_Areas_Conhecimentos_Especificos_Tarde.pdf` (`87,000 B`)
- Gabarito Gerais (Todas as Áreas, Manhã): `https://www.bcb.gov.br/htms/concursos/analista2009/Gabarito_Analista_Todas_as_Areas_Conhecimentos_Gerais_Manha.pdf` (`17,735 B`)

#### 12. `bcb-2010-analista-ti` (`verified`)
- Prova 3 Área 1 Específicos (Tarde): `https://www.bcb.gov.br/htms/concursos/analista2009/Prova_3_Analista_Area_1_Conhecimentos_Especificos_Tarde.pdf` (`151,136 B`)
- Prova 3 Área 1 Gerais & Discursiva (Manhã): `https://www.bcb.gov.br/htms/concursos/analista2009/Prova_3_Analista_Area_1_Conhecimentos_Gerais_e_Discursiva_Manha.pdf` (`153,774 B`)
- Shares both Gabarito PDFs (Tarde & Manhã) with `bcb-2010-analista-economia`.

#### 13. `bcb-2010-tecnico` (`verified`)
- Source page: `https://www.bcb.gov.br/htms/concursos/tecnico2009/tecnico2009.asp?frame=1`
- Prova 1 Área 1 (Gabarito 1 Verde, 1–80): `https://www.bcb.gov.br/htms/concursos/tecnico2009/Prova_1_Tecnico_Area_1_Gabarito_1_Verde.pdf` (`361,116 B`)
- Gabarito Área 1 Específicos (41–80): `https://www.bcb.gov.br/htms/concursos/tecnico2009/Gabarito_Tecnico_Area_1_Conhecimentos_Especificos.pdf` (`18,570 B`)
- Gabarito Áreas 1 e 2 Gerais (1–40): `https://www.bcb.gov.br/htms/concursos/tecnico2009/Gabarito_Tecnico_Areas_1_e_2_Conhecimentos_Gerais.pdf` (`18,590 B`)

#### 14. `bcb-2006-analista-economia` (`verified`)
- Source page: `https://www.concursosfcc.com.br/concursos/bcent105/provas/index.html`
- Prova Área 3 Tipo 001 (Tarde, Específicos): `https://www.concursosfcc.com.br/concursos/bcent105/provas/tarde/Prova-ANA3-Tipo-001.pdf` (`129,993 B`)
- Gabarito Área 3 Tipo 001 Folha 2 (Tarde): `https://www.concursosfcc.com.br/concursos/bcent105/provas/Gabarito_3_tipo_1_Folha_2.pdf` (`2,975 B`)
- Prova Área 3 Tipo 001 (Manhã, Gerais): `https://www.concursosfcc.com.br/concursos/bcent105/provas/manha/Prova-ANA3-Tipo-001.pdf` (`130,380 B`)
- Gabarito Área 3 Tipo 001 Folha 1 (Manhã): `https://www.concursosfcc.com.br/concursos/bcent105/provas/Gabarito_3_tipo_1_Folha_1.pdf` (`2,959 B`)

#### 15. `bcb-2006-tecnico` (`verified`)
- Prova Tipo 001 (Manhã, 1–60): `https://www.concursosfcc.com.br/concursos/bcent105/provas/manha/Prova-TECN-Tipo-001.pdf` (`145,859 B`)
- Gabarito Tipo 001 Folha 1: `https://www.concursosfcc.com.br/concursos/bcent105/provas/Gabarito_T_tipo_1_Folha_1.pdf` (`2,981 B`)

---

## 2. Manual Drop-In Workflow (`tools/apostilando-crawler/inbox/`)

For any exam marked `manual_download_required` (currently only **`bnb-2024-analista-bancario`**), download the official PDFs in a regular browser session (without bypassing CAPTCHAs or login gates) and place them using the exact filenames declared in `manifest.json`:

```text
tools/apostilando-crawler/inbox/
├── bnb-2024-analista-bancario-prova.pdf       # Analista Bancário 1 – Prova (Gabarito 1)
└── bnb-2024-analista-bancario-gabarito.pdf    # Gabarito Oficial Definitivo (01/2024)
```

- When ingesting `bnb-2024-analista-bancario`, ensure the booklet number (`Gabarito 1`, `Gabarito 2`, or `Gabarito 3`) matches the column read from the gabarito PDF.
- Keep `tools/apostilando-crawler/inbox/` gitignored so raw PDF binaries are never committed.

---

## 3. Banca Parser Specification

Inspired by the deterministic, zero-LLM extraction architecture in [`athosroque/scraper-cebraspe`](https://github.com/athosroque/scraper-cebraspe) (specifically `src/prova_parser.py`, `src/gabarito_parser.py`, `ADR-031`, and `ADR-038`).

### Common Rules Across All 4 Profiles
1. **Visual reading order before text parsing:** Use bounding-box sorting (e.g., PyMuPDF `page.get_text("dict")` / `words`) instead of raw PDF stream order. In two-column booklets, sort by `(is_right_column, effective_y0, x0)` where `effective_y0` ignores empty whitespace spans (`_eff_y0` pattern from `scraper-cebraspe`).
2. **Noise & header/footer stripping:** Strip recurring institutional headers, page numbers, exam codes (`CEBRASPE – BCB – Edital: 2024`, `-- CONHECIMENTOS ESPECÍFICOS --`, `RASCUNHO`), and lines repeated on ≥ 2 pages within the bottom 5 lines.
3. **Atomic validation against gabarito:** Never emit a partial `origin: "oficial"` pack unless `set(parsed_question_numbers) == set(gabarito_numbers)` (for merged split booklets, union `CB`/`CG` + `Específicos`).
4. **Apostilando schema mapping (`database/seed_packs/pack.schema.json`):**
   - `origin`: `"oficial"`
   - `questionFormat`: `"true_false"` (`options`: `[{"key":"C","text":"Certo"},{"key":"E","text":"Errado"}]`, `correctAnswer`: `"C" | "E" | "ANULADA"`) or `"multiple_choice_5"` (exactly 5 options `A`–`E`, `correctAnswer`: `"A" | "B" | "C" | "D" | "E" | "ANULADA"`).
   - `isAnnulled`: `true` whenever `correctAnswer === "ANULADA"`.
   - `stem` max length: 5,000 chars (preserve stimulus text prepended cleanly or clipped safely with flag if exceeded); option `text` max length: 1,000 chars.

---

### Profile 1: `cebraspe_tf` (8 exams)
Applies to: `bnb-2022-analista-sistemas`, `bnb-2018-analista-bancario`, `bnb-2018-analista-sistemas`, `bcb-2024-analista-economia`, `bcb-2024-analista-ti`, `bcb-2013-analista-economia`, `bcb-2013-analista-ti`, `bcb-2013-tecnico`.

**Concrete patterns from `athosroque/scraper-cebraspe`:**
- **Two-column detection (`ordenar_blocos` / `_duas_colunas`):** A page is two-column when any text block has `mid - 12 <= x0 <= mid + 25` and width `> 0.35 * page_width`, where `mid = page_width / 2`. Right-column predicate: `b["bbox"][0] >= mid - 12`.
- **Booklet code extraction (`PADRAO_CODIGO_CADERNO`):** Match `\b(\d{3})_([A-Z0-9]+(?:_[A-Z0-9]+){0,4})_(C[BG]\d*|\d{3})_(\d{2})\b` inside PDF content (handles e.g. `959_BCB_CB1_01`, `959_BCB_001_01`, `772_BNB_001_01`). Older 2013/2018 codes also appear as `BACEN13_003_07`, `424_BNB_001_00_MATRIZ`.
- **Item boundary & margin clustering:** Detect column left margins (`_detectar_margens_colunas`), then accept an item marker `1..120` only when anchored near the column margin in its own typographic span (prevents matching inline numbers like years or quantities).
- **Continuation indent (`_recuo_item`):** Measure `delta = next_line.x0 - item_num.x0`. Clamp strictly to **`12 < delta < 24` pt** (default `18.0` pt). This isolates wrapped item lines (~18 pt indent) from subsequent shared stimulus paragraphs (~28–29 pt indent).
- **Shared stimulus & command association:** Track `secao` banners (`-- CONHECIMENTOS BÁSICOS --`, `-- CONHECIMENTOS ESPECÍFICOS --`), `Texto ...` blocks (`Texto CG1A1-I`, `Texto 2A1-I`), and command sentences (`PADRAO_COMANDO_OBJETIVO`: `Julgue os itens a seguir...`, `Acerca de..., julgue os itens subsequentes`). Attach the active stimulus/command context to every item governed by it until the next command or section banner.
- **Horizontal gabarito table pairing (`ler_grade_tipada_de_linhas`):**
  1. Group `page.get_text("words")` into visual rows by vertical center `(y0 + y1) / 2` with `tolerance = 3.0` pt, sorted by `x0`.
  2. Find rows starting with `"Item"` (C/E) or `"Questão"` (MC). Ignore zero-padding tokens (`"0"`).
  3. Find the matching `"Gabarito"` row within the next 1–2 visual rows.
  4. Pair each item number `w` with the letter token `c` minimizing `|center_x(c) - center_x(w)|` (must be `<= 8` pt).
  5. Validate letters against `{"C", "E", "X"}`. Map `"X"` → `correctAnswer: "ANULADA"`, `isAnnulled: true`.
  6. Note that **split-booklet exams** combine two grids (e.g., `1..50` + `51..120`, or `1..60` + `61..120` for `bcb-2013-tecnico`).
- **Code/pseudocode blocks:** Detect monospace fonts (`_obter_fontes_monoespacadas`) and SQL/OOP/YAML prefixes (`PADRAO_CODIGO_INICIO`) so line breaks and indentation are preserved inside TI items.

---

### Profile 2: `cesgranrio_mc5` (4 exams)
Applies to: `bnb-2024-analista-bancario`, `bcb-2010-analista-economia`, `bcb-2010-analista-ti`, `bcb-2010-tecnico`.

- **Layout:** Two-column pages (except cover/instructions and occasional full-width tables/stimuli). Apply the same `(is_right_column, effective_y0, x0)` ordering as `cebraspe_tf`.
- **Question numbering:** Numeric headers positioned directly above the stem (`1`, `2`, ..., `60`/`80`, or `QUESTÃO 01` in newer variants) anchored on the column margin. Preserve discipline headers (`LÍNGUA PORTUGUESA`, `MATEMÁTICA/RACIOCÍNIO LÓGICO E QUANTITATIVO`, `CONHECIMENTOS BANCÁRIOS`, `CONHECIMENTOS GERAIS`, `CONHECIMENTOS ESPECÍFICOS`).
- **Shared stimulus blocks:** Match `Texto I`, `Texto II`, `Considere o texto... para responder às questões de nºs X e Y`. Maintain a sliding range map `[start_q, end_q] -> stimulus_text`.
- **Alternatives (`(A)`..`(E)`):** Match `^\(([A-E])\)\s*` at the column margin, accepting consecutive sequences `A -> B -> C -> D -> E` (multiline continuations until next marker or next question). Verify exactly 5 options per question.
- **Gabarito table parsing:**
  - Single-version sheets (e.g., `BCB 2010 Analista`): pairs formatted as `1-D`, `31-B` (two or more columns of `N-L`).
  - Multi-booklet sheets (e.g., `BCB 2010 Técnico` and `BNB 2024`): columns headed `GABARITO 1 VERDE`, `GABARITO 2 AZUL`, `GABARITO 3 AMARELA`, `GABARITO 4 BRANCA` (or `GABARITO 1 / 2 / 3`). Parse by column `center_x` and lock strictly to the booklet number printed on the cover of the ingested prova PDF.
  - **Annulments:** Map `ANULADA`, `*`, `-`, or `X` → `correctAnswer: "ANULADA"`, `isAnnulled: true`.

---

### Profile 3: `fgv_mc5` (1 exam)
Applies to: `bnb-2014-analista-bancario` (and future `bcb26` / BNB 2027 FGV exams).

- **Layout:** Strict two-column layout with vertical divider rule. Sort blocks left column top-to-bottom, then right column top-to-bottom (`effective_y0`). Strip footer (`Banco do Nordeste Concurso Público 2014 FGV – Projetos`) and `RASCUNHO` pages.
- **Question numbering:** Bold numeric markers `1`..`80` (for BNB 2014) anchored on the column left margin.
- **Discipline headers:** Centered/bold labels (`Língua Portuguesa`, `Matemática e Raciocínio Lógico`, `Conhecimentos Bancários`). Keep `current_discipline` state as questions are parsed.
- **Alternatives (`(A)`..`(E)`):** Match `^\(([A-E])\)\s*` or `^([A-E])\)\s*`, requiring a complete ordered run of 5 options per question.
- **Gabarito definitivo mapping:**
  - FGV publishes **all booklet types** (`Tipo 1 – Branca`, `Tipo 2 – Verde`, `Tipo 3 – Amarela`, `Tipo 4 – Azul`) inside a single PDF (`bnb14_gabarito_definitivo.pdf`), each formatted as horizontal 20-column grids (`1..20`, `21..40`, `41..60`, `61..80`).
  - Slice strictly from the heading matching the ingested booklet (`Analista Bancario 1 – Tipo 1`) up to the next `Analista ... – Tipo` heading.
  - **Annulments:** FGV marks annulled questions with `*` (legend: `(*) Questão anulada`; e.g., Tipo 1 Q58 and Q66) or `ANULADA` in newer editais → map to `correctAnswer: "ANULADA"`, `isAnnulled: true`.

---

### Profile 4: `fcc_mc5` (2 exams)
Applies to: `bcb-2006-analista-economia`, `bcb-2006-tecnico`.

- **Layout:** Two-column booklet layout (`Manhã` and `Tarde` separate PDFs for Analista; single `Manhã` PDF for Técnico). Apply column-aware visual sorting.
- **Question numbering:** `1.`..`50.` / `1.`..`60.` (Analista) and `1.`..`60.` (Técnico) anchored on column left margin.
- **Shared stimulus:** `Atenção: As questões de números X a Y referem-se ao texto seguinte.` — parse range `(X, Y)` and attach the stimulus text to all questions `X <= n <= Y`.
- **Alternatives (`(A)`..`(E)`):** Match `^\(([A-E])\)\s*` sequentially; validate 5 options per question.
- **Gabarito tables:**
  - Each booklet type (`Tipo 001`–`Tipo 005`) and session (`Folha_1` = Manhã, `Folha_2` = Tarde) has its own tiny (~3 KB) PDF (`Gabarito_3_tipo_1_Folha_1.pdf`, `Gabarito_3_tipo_1_Folha_2.pdf`, `Gabarito_T_tipo_1_Folha_1.pdf`).
  - Extract `CADERNO` / `PROVA` / `TIPO` header from the PDF to assert an exact match against the exam PDF booklet code before pairing answers.
  - **Annulments:** Map `ANULADA`, `*`, or `X` → `correctAnswer: "ANULADA"`, `isAnnulled: true`.

---

## 4. `upcomingEditais` (Excluded from Historical `exams` Array)

Per repository scope (`app/Support/ConcursoRegistry.php`), the unadministered **BCB 2026/2027 (FGV)** contest is tracked separately and MUST NOT be added to `tools/apostilando-crawler/manifest.json` until its exams are administered and official *Cadernos de Provas* and *Gabaritos Definitivos* are published:

| Field | Value |
|---|---|
| Organ | Banco Central do Brasil (BCB) |
| Banca | FGV |
| Portal URL | `https://conhecimento.fgv.br/concursos/bcb26` (verified reachable: `HTTP 200`, `28,552 B` on 2026-12-28) |
| Publication Date | `2026-12-28` |
| Editais | `Edital nº 01/2026` (Auditor — 90q A–E, 100 vagas) and `Edital nº 02/2026` (Técnico — 80q A–E, 50 vagas) |
| Registration Window | `04/01/2027` a `04/02/2027` |
| Scheduled Exam Date | `2027-04-11` |
| Expected Parser Profile | `fgv_mc5` |

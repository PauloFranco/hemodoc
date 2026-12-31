(() => {
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    const next = theme === 'paper' ? 'paper' : 'ink';
    root.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'paper' ? '#f4f1ea' : '#090909');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(next === 'paper'));
    if (themeLabel) themeLabel.textContent = next === 'paper' ? 'Ink' : 'Paper';
  }

  const params = new URLSearchParams(window.location.search);
  const queryTheme = params.get('theme');
  const savedTheme = (() => {
    try { return window.localStorage.getItem('hemodoc-theme'); } catch { return null; }
  })();
  applyTheme(queryTheme || savedTheme || 'ink');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'paper' ? 'ink' : 'paper';
      applyTheme(next);
      try { window.localStorage.setItem('hemodoc-theme', next); } catch {}
    });
  }

  function wireCopy(btn) {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const text = target.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied';
      btn.setAttribute('data-copied', 'true');
      window.setTimeout(() => {
        btn.textContent = prev;
        btn.removeAttribute('data-copied');
      }, 1400);
    });
  }
  document.querySelectorAll('.bs-copy-btn').forEach(wireCopy);

  if (!document.getElementById('install-tabs')) {
    return;
  }

  const INSTALL_SNIPPETS = {
    cli: 'blood build hemodoc_cli.main --release',
    dep: 'blood pkg add github:PauloFranco/hemodoc@v0.3.1 --caps Fs,Process'
  };
  const installCmd = document.getElementById('install-cmd');
  document.querySelectorAll('#install-tabs .bs-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#install-tabs .bs-tab').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      const key = tab.getAttribute('data-install');
      if (installCmd && key && INSTALL_SNIPPETS[key]) {
        installCmd.textContent = INSTALL_SNIPPETS[key];
      }
    });
  });

  const STAGES = {
    fetch: {
      title: '01 FETCH — Download',
      sig: 'One safe request',
      desc: 'Downloads a public page or PDF and checks every redirect before following it, with a 32 MB size limit.',
      code: 'hemodoc fetch https://example.org/report.pdf --out ./report.pdf --require-pdf'
    },
    crawl: {
      title: '02 CRAWL — Discover',
      sig: 'Polite link walking',
      desc: 'Follows links on public pages, respects robots.txt, stays inside your depth and folder limits, and finds PDFs automatically.',
      code: 'hemodoc crawl https://example.org/docs/ --max-depth 2 --pdf-only'
    },
    extract: {
      title: '03 EXTRACT — Read PDFs',
      sig: 'Built-in PDF reader',
      desc: 'Reads text from digital PDFs with accents preserved, keeps page breaks intact, and cleans up repeated page noise.',
      code: 'hemodoc extract report.pdf --format md --out report.md'
    },
    parse: {
      title: '04 PARSE — Structure',
      sig: 'Booklets & answer keys',
      desc: 'Turns English or Portuguese true/false and multiple-choice exam booklets into structured records with matched answer keys.',
      code: 'hemodoc parse --profile true_false --input quiz.pdf --answer-key key.pdf --format json'
    },
    export: {
      title: '05 EXPORT — Save',
      sig: 'Markdown, JSON, or JSONL',
      desc: 'Saves extracted reports and parsed booklets as clean Markdown for reading or structured JSON and JSONL for scripts and apps.',
      code: 'hemodoc run --manifest jobs.json --out-dir ./output --format json'
    }
  };

  function renderStage(key) {
    const s = STAGES[key];
    const detail = document.getElementById('stage-detail');
    if (!s || !detail) return;
    detail.innerHTML =
      '<div class="bs-stage-meta"><strong>' + escapeHtml(s.title) + '</strong><span class="bs-stage-sig">' + escapeHtml(s.sig) + '</span></div>' +
      '<p class="bs-stage-desc">' + escapeHtml(s.desc) + '</p>' +
      '<div class="bs-code-panel"><pre>' + escapeHtml(s.code) + '</pre></div>';
  }
  renderStage('fetch');

  document.querySelectorAll('#stage-tabs .bs-stage-pill').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#stage-tabs .bs-stage-pill').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderStage(tab.getAttribute('data-stage'));
    });
  });

  const CLI_DOCS = {
    inspect: {
      usage: 'hemodoc inspect <file.pdf> [--format json|text]',
      desc: 'Checks a PDF and reports its page count, whether it is password-protected, and whether it uses text encoding tables.',
      flags: [
        ['--format json|text', 'Output as readable text (default) or JSON']
      ],
      sample: 'hemodoc inspect report.pdf --format json'
    },
    extract: {
      usage: 'hemodoc extract <file> [--format md|json|text] [--out <path>] [--from-text] [--strip-line <text>] [--no-default-noise]',
      desc: 'Reads a digital PDF (or plain text file with --from-text), cleans up repeated headers or footers, and outputs Markdown, JSON, or plain text.',
      flags: [
        ['--format md|json|text', 'Output format (default: Markdown)'],
        ['--out <path>', 'Save output to a file instead of printing'],
        ['--from-text', 'Read a plain .txt file instead of a PDF'],
        ['--strip-line <text>', 'Extra repeated line to remove (repeatable)'],
        ['--no-default-noise', 'Keep all lines without default cleanup rules']
      ],
      sample: 'hemodoc extract report.pdf --format md --out report.md'
    },
    fetch: {
      usage: 'hemodoc fetch <url> --out <path> [--require-pdf] [--overwrite] [--max-bytes N]',
      desc: 'Downloads a single public URL safely, checking every redirect hop before following it.',
      flags: [
        ['--out <path>', 'Where to save the downloaded file (required)'],
        ['--require-pdf', 'Reject the file unless it is a valid PDF'],
        ['--overwrite', 'Replace an existing file instead of skipping it'],
        ['--max-bytes N', 'Set a custom maximum download size']
      ],
      sample: 'hemodoc fetch https://example.org/doc.pdf --out ./doc.pdf --require-pdf'
    },
    crawl: {
      usage: 'hemodoc crawl <url> [--max-depth N] [--max-pages N] [--same-host|--any-host] [--path-prefix <p>] [--pdf-only] [--no-robots] [--download-dir <dir>] [--format json|text]',
      desc: 'Walks public links while respecting robots.txt, stays within the limits you choose, and can save every PDF it finds.',
      flags: [
        ['--max-depth / --max-pages', 'Limit how deep and how many pages to visit'],
        ['--same-host | --any-host', 'Stay on the starting domain or follow external links'],
        ['--path-prefix <p>', 'Only visit links under a specific folder path'],
        ['--pdf-only / --no-robots', 'List only PDF links, or ignore robots.txt rules'],
        ['--download-dir <dir>', 'Automatically download each discovered PDF'],
        ['--format json|text', 'Output as JSON (default) or readable text']
      ],
      sample: 'hemodoc crawl https://example.org/docs/ --max-depth 2 --pdf-only --format json'
    },
    parse: {
      usage: 'hemodoc parse --profile <document|true_false|multiple_choice> --input <path> [--supplemental <path>] [--answer-key <path>] [--supplemental-key <path>] [--booklet <label>] [--split-offset N] [--lang en|pt] [--format json|jsonl|md] [--out <path>] [--from-text] [--strip-line <text>]',
      desc: 'Turns a report or exam booklet into structured JSON, JSONL, or Markdown and automatically detects answer-key layouts.',
      flags: [
        ['--profile', 'Choose document, true_false, or multiple_choice'],
        ['--answer-key', 'Optional answer key file to match with items'],
        ['--supplemental / -key', 'Optional second booklet part and its answer key'],
        ['--booklet / --split-offset', 'Booklet label and starting question number offset'],
        ['--lang en|pt', 'Use English (default) or Portuguese booklet rules'],
        ['--format json|jsonl|md', 'Choose JSON, line-by-line JSONL, or Markdown'],
        ['--strip-line <text>', 'Extra repeated line to remove (repeatable)']
      ],
      sample: 'hemodoc parse --profile true_false --input quiz.pdf --answer-key key.pdf --format json'
    },
    run: {
      usage: 'hemodoc run --manifest <path> [--job <id>] [--profile <p>] [--inbox-dir <dir>] [--out-dir <dir>] [--format json|jsonl|md] [--offline] [--from-text]',
      desc: 'Runs a batch job list from a JSON file to download, read, and parse multiple documents into an output folder.',
      flags: [
        ['--manifest <path>', 'JSON file listing the documents to process'],
        ['--job <id> / --profile <p>', 'Run only one job or one document type'],
        ['--inbox-dir / --out-dir', 'Folders for cached inputs and finished outputs'],
        ['--offline', 'Use only local files without making web requests'],
        ['--from-text', 'Read plain .txt inputs instead of PDF files']
      ],
      sample: 'hemodoc run --manifest jobs.json --inbox-dir ./inbox --out-dir ./output --offline --format json'
    }
  };

  function renderCli(cmd) {
    const d = CLI_DOCS[cmd];
    const panel = document.getElementById('cli-panel');
    if (!d || !panel) return;
    const rows = d.flags.map((pair) => '<tr><td><code>' + escapeHtml(pair[0]) + '</code></td><td>' + escapeHtml(pair[1]) + '</td></tr>').join('');
    panel.innerHTML =
      '<div class="bs-code-panel">' +
        '<div class="bs-code-head"><span>usage // ' + escapeHtml(cmd) + '</span><button type="button" class="bs-copy-btn" data-copy-target="cli-sample-code">Copy example</button></div>' +
        '<pre class="bs-cli-usage">' + escapeHtml(d.usage) + '</pre>' +
        '<pre id="cli-sample-code">' + escapeHtml(d.sample) + '</pre>' +
      '</div>' +
      '<p class="bs-stage-desc">' + escapeHtml(d.desc) + '</p>' +
      '<div class="bs-table-wrap"><table class="bs-table"><thead><tr><th>Flag</th><th>What it does</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    const copyBtn = panel.querySelector('.bs-copy-btn');
    if (copyBtn) wireCopy(copyBtn);
  }
  renderCli('inspect');

  document.querySelectorAll('#cli-tabs .bs-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#cli-tabs .bs-tab').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderCli(tab.getAttribute('data-cli'));
    });
  });
})();

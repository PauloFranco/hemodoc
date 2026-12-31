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
    dep: 'blood pkg add github:PauloFranco/hemodoc@v0.3.1 --caps Fs,Process',
    cli: 'blood build hemodoc_cli.main --release',
    agent: 'Set up hemodoc v0.3.1 from https://github.com/PauloFranco/hemodoc and read skills/hemodoc/SKILL.md.',
    smoke: 'hemodoc run --manifest fixtures/sample-manifest.json --inbox-dir fixtures \\\n    --out-dir /tmp/hemodoc-out --from-text --offline --format json'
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

  const EFFECT_MODES = {
    live: {
      file: 'mode: live_production.blood',
      badge: 'Fs + Process',
      code:
'<span class="tk-k">provide</span> <span class="tk-p">{</span>\n    hemodoc.fetch.HttpTransport.CurlCli<span class="tk-p">,</span>\n    hemodoc.pdf.PdfExtractor.Native<span class="tk-p">,</span>\n    hemodoc.structured.classifier.ItemClassifier.KeywordRules(rules<span class="tk-p">,</span> <span class="tk-s">"General"</span>)\n<span class="tk-p">}</span> <span class="tk-p">{</span>\n    <span class="tk-k">let</span> doc = hemodoc.doc.extract_document(<span class="tk-s">"report.pdf"</span><span class="tk-p">,</span> rules_noise)?\n    <span class="tk-k">let</span> md = hemodoc.export.encode_document_markdown(doc)\n<span class="tk-p">}</span>',
      caps: [
        ['std.sys.Fs', 'GRANTED', 'active'],
        ['std.sys.Process', 'GRANTED (curl only)', 'active'],
        ['Public Network (TLS 1.2/1.3)', 'ALLOWED · NO -L', 'active'],
        ['Deterministic Replay', 'EXTERNAL I/O', 'denied']
      ]
    },
    offline: {
      file: 'mode: offline_replay.blood',
      badge: 'Fs Only · Offline',
      code:
'<span class="tk-k">provide</span> <span class="tk-p">{</span>\n    hemodoc.fetch.HttpTransport.Unavailable<span class="tk-p">,</span>\n    hemodoc.pdf.PdfExtractor.PlainText<span class="tk-p">,</span>\n    hemodoc.structured.classifier.ItemClassifier.Noop\n<span class="tk-p">}</span> <span class="tk-p">{</span>\n    <span class="tk-k">let</span> out = hemodoc.pipeline.run_job(job<span class="tk-p">,</span> <span class="tk-s">"fixtures"</span><span class="tk-p">,</span> .PlainText)?\n<span class="tk-p">}</span>',
      caps: [
        ['std.sys.Fs', 'GRANTED (local inbox)', 'active'],
        ['std.sys.Process', 'NOT NEEDED', 'denied'],
        ['Public Network', 'BLOCKED (Unavailable)', 'denied'],
        ['Deterministic Replay', 'LOCAL FIXTURES', 'active']
      ]
    },
    test: {
      file: 'mode: hermetic_vm_test.blood',
      badge: 'Zero I/O · VM Safe',
      code:
'<span class="tk-k">provide</span> <span class="tk-p">{</span>\n    hemodoc.fetch.HttpTransport.Mock(routes)<span class="tk-p">,</span>\n    hemodoc.pdf.PdfExtractor.Stub(<span class="tk-s">"# Title\\nPage 1\\fPage 2"</span>)<span class="tk-p">,</span>\n    hemodoc.structured.classifier.ItemClassifier.KeywordRules(rules<span class="tk-p">,</span> <span class="tk-s">"General"</span>)\n<span class="tk-p">}</span> <span class="tk-p">{</span>\n    <span class="tk-k">let</span> res = hemodoc.crawl.crawl(<span class="tk-s">"https://example.com/"</span><span class="tk-p">,</span> cfg)?\n    <span class="tk-k">let</span> doc = hemodoc.doc.extract_document(<span class="tk-s">"virtual.pdf"</span><span class="tk-p">,</span> noise)?\n<span class="tk-p">}</span>',
      caps: [
        ['std.sys.Fs', 'BLOCKED (in-memory)', 'denied'],
        ['std.sys.Process', 'BLOCKED (in-memory)', 'denied'],
        ['Public Network', 'MOCK ROUTES ONLY', 'denied'],
        ['Deterministic Replay', '100% HERMETIC', 'active']
      ]
    }
  };

  function renderEffectMode(modeKey) {
    const m = EFFECT_MODES[modeKey];
    if (!m) return;
    const filename = document.getElementById('effect-filename');
    const badge = document.getElementById('effect-caps-badge');
    const code = document.getElementById('effect-code');
    const list = document.getElementById('effect-cap-list');
    if (!filename || !badge || !code || !list) return;
    filename.textContent = m.file;
    badge.textContent = m.badge;
    code.innerHTML = m.code;
    list.innerHTML = m.caps
      .map((row) => '<div class="bs-cap-row" data-state="' + escapeHtml(row[2]) + '"><span class="bs-cap-name">' + escapeHtml(row[0]) + '</span><span class="bs-cap-val bs-cap-ok">' + escapeHtml(row[1]) + '</span></div>')
      .join('');
  }
  renderEffectMode('live');

  document.querySelectorAll('#effect-tabs .bs-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#effect-tabs .bs-tab').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderEffectMode(tab.getAttribute('data-mode'));
    });
  });

  const STAGES = {
    fetch: {
      title: '01 FETCH — hemodoc.fetch',
      sig: 'needs { HttpTransport } fails { FetchError }',
      desc: 'Validates the starting URL and every 30x redirect hop against SSRF rules while capping redirects (10), body size (32 MiB), and optional %PDF- magic.',
      code:
'<span class="tk-k">let</span> cfg = hemodoc.fetch.default_fetch_config()\n<span class="tk-k">let</span> pdf_bytes = hemodoc.fetch.fetch_pdf_bytes(<span class="tk-s">"https://example.org/doc.pdf"</span><span class="tk-p">,</span> cfg)?'
    },
    crawl: {
      title: '02 CRAWL — hemodoc.crawl',
      sig: 'needs { HttpTransport } fails { FetchError }',
      desc: 'Follows RFC 9309 robots.txt rules and walks HTML links breadth-first within explicit depth, page, host, and path-prefix limits.',
      code:
'<span class="tk-k">let</span> cfg = hemodoc.crawl.default_crawl_config()\n<span class="tk-k">let</span> result = hemodoc.crawl.crawl(<span class="tk-s">"https://example.org/"</span><span class="tk-p">,</span> cfg)?'
    },
    extract: {
      title: '03 EXTRACT — hemodoc.pdf & hemodoc.doc',
      sig: 'needs { PdfExtractor } fails { PdfError }',
      desc: 'Inspects and extracts PDFs purely in Blood via bloodletting@v0.1.1 (caps: []), splitting pages on \\n\\f\\n, stripping noise, and detecting headings.',
      code:
'<span class="tk-k">let</span> text = hemodoc.pdf.extract_pdf_bytes(bytes.view_of())?\n<span class="tk-k">let</span> doc = hemodoc.doc.extract_document(<span class="tk-s">"report.pdf"</span><span class="tk-p">,</span> hemodoc.doc.default_noise_rules())?'
    },
    parse: {
      title: '04 PARSE — hemodoc.structured.*',
      sig: 'pure parse · ItemClassifier for tagging',
      desc: 'Parses English or Portuguese C/E true/false and 5-option multiple-choice booklets with KeyLayout.Auto answer keys and keyword tagging.',
      code:
'<span class="tk-k">let</span> parsed = hemodoc.structured.true_false.parse_true_false(text<span class="tk-p">,</span> .Some(key)<span class="tk-p">,</span> cfg)\n<span class="tk-k">let</span> tagged = hemodoc.structured.classifier.classify_assessment(parsed)'
    },
    export: {
      title: '05 EXPORT — hemodoc.export',
      sig: 'pure · zero I/O',
      desc: 'Serializes documents, crawl summaries, and parsed assessments into deterministic RFC 8259 JSON, streaming JSONL, or clean Markdown.',
      code:
'<span class="tk-k">let</span> json = hemodoc.export.encode_assessment_json(tagged)\n<span class="tk-k">let</span> md = hemodoc.export.encode_document_markdown(doc)'
    }
  };

  function renderStage(key) {
    const s = STAGES[key];
    const detail = document.getElementById('stage-detail');
    if (!s || !detail) return;
    detail.innerHTML =
      '<div class="bs-stage-meta"><strong>' + escapeHtml(s.title) + '</strong><span class="bs-stage-sig">' + escapeHtml(s.sig) + '</span></div>' +
      '<p class="bs-stage-desc">' + escapeHtml(s.desc) + '</p>' +
      '<div class="bs-code-panel"><pre>' + s.code + '</pre></div>';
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
      desc: 'Inspects PDF bytes via bloodletting@v0.1.1 and reports encryption (/Encrypt), exact page count, and /ToUnicode usage.',
      flags: [
        ['--format json|text', 'Output format (default: text)']
      ],
      sample: '$ hemodoc inspect report.pdf --format json'
    },
    extract: {
      usage: 'hemodoc extract <file> [--format md|json|text] [--out <path>] [--from-text] [--strip-line <text>] [--no-default-noise]',
      desc: 'Extracts pages via pure-Blood PdfExtractor.Native (bloodletting@v0.1.1) by default, strips noise, and emits Markdown (default), JSON, or plain full_text.',
      flags: [
        ['--format md|json|text', 'Output serializer (default: md)'],
        ['--out <path>', 'Write atomically instead of stdout'],
        ['--from-text', 'Use PdfExtractor.PlainText for .txt input'],
        ['--strip-line <text>', 'Repeatable extra line pattern to strip'],
        ['--no-default-noise', 'Disable default_noise_rules()']
      ],
      sample: '$ hemodoc extract fixtures/sample-report.txt --from-text --format md'
    },
    fetch: {
      usage: 'hemodoc fetch <url> --out <path> [--require-pdf] [--overwrite] [--max-bytes N]',
      desc: 'Downloads a single resource under HttpTransport.CurlCli with per-hop SSRF checks (no curl -L).',
      flags: [
        ['--out <path>', 'Destination path (required)'],
        ['--require-pdf', 'Verify %PDF- magic header'],
        ['--overwrite', 'Replace existing file instead of skipping'],
        ['--max-bytes N', 'Override max body size cap']
      ],
      sample: '$ hemodoc fetch https://example.org/doc.pdf --out /tmp/doc.pdf --require-pdf'
    },
    crawl: {
      usage: 'hemodoc crawl <url> [--max-depth N] [--max-pages N] [--same-host|--any-host] [--path-prefix <p>] [--pdf-only] [--no-robots] [--download-dir <dir>] [--format json|text]',
      desc: 'Runs bounded BFS link discovery under RFC 9309 robots.txt rules and optionally downloads discovered PDFs.',
      flags: [
        ['--max-depth / --max-pages', 'Traversal bounds'],
        ['--same-host | --any-host', 'Restrict crawl host scope'],
        ['--path-prefix <p>', 'Keep URLs starting with prefix'],
        ['--pdf-only / --no-robots', 'Filter PDF links or skip robots.txt'],
        ['--download-dir <dir>', 'Fetch each discovered PDF'],
        ['--format json|text', 'Default: json (encode_crawl_result_json)']
      ],
      sample: '$ hemodoc crawl https://example.org/docs/ --max-depth 2 --pdf-only --format json'
    },
    parse: {
      usage: 'hemodoc parse --profile <document|true_false|multiple_choice> --input <path> [--supplemental <path>] [--answer-key <path>] [--supplemental-key <path>] [--booklet <label>] [--split-offset N] [--lang en|pt] [--format json|jsonl|md] [--out <path>] [--from-text] [--strip-line <text>]',
      desc: 'Parses documents or structured true/false and multiple-choice booklets with KeyLayout.Auto. document rejects jsonl (exit 2).',
      flags: [
        ['--profile', 'document, true_false, or multiple_choice'],
        ['--answer-key', 'Main answer key file (KeyLayout.Auto)'],
        ['--supplemental / -key', 'Optional split booklet & key'],
        ['--booklet / --split-offset', 'Booklet label and item offset'],
        ['--lang en|pt', 'Portuguese C/E config when --lang pt'],
        ['--format json|jsonl|md', 'Output format; warnings go to stderr'],
        ['--strip-line <text>', 'Repeatable extra line pattern to strip']
      ],
      sample: '$ hemodoc parse --profile true_false --input fixtures/sample-tf-quiz.txt \\\n    --answer-key fixtures/sample-tf-key.txt --from-text --format json'
    },
    run: {
      usage: 'hemodoc run --manifest <path> [--job <id>] [--profile <p>] [--inbox-dir <dir>] [--out-dir <dir>] [--format json|jsonl|md] [--offline] [--from-text]',
      desc: 'Executes parse_manifest -> filter_jobs -> fetch_job_files -> pipeline.run_job and writes <out-dir>/<job.id>.<ext>.',
      flags: [
        ['--manifest <path>', 'JSON file matching manifest.schema.json'],
        ['--job <id> / --profile <p>', 'Filter manifest jobs'],
        ['--inbox-dir / --out-dir', 'Local input cache and output directory'],
        ['--offline', 'Bind HttpTransport.Unavailable (local only)'],
        ['--from-text', 'Use PdfExtractor.PlainText (default: PdfExtractor.Native)']
      ],
      sample: '$ hemodoc run --manifest fixtures/sample-manifest.json --inbox-dir fixtures \\\n    --out-dir /tmp/hemodoc-out --from-text --offline --format json'
    }
  };

  function renderCli(cmd) {
    const d = CLI_DOCS[cmd];
    const panel = document.getElementById('cli-panel');
    if (!d || !panel) return;
    const rows = d.flags.map((pair) => '<tr><td><code>' + escapeHtml(pair[0]) + '</code></td><td>' + escapeHtml(pair[1]) + '</td></tr>').join('');
    panel.innerHTML =
      '<div class="bs-code-panel">' +
        '<div class="bs-code-head"><span>usage // ' + escapeHtml(cmd) + '</span><button type="button" class="bs-copy-btn" data-copy-target="cli-sample-code">Copy smoke</button></div>' +
        '<pre class="bs-cli-usage">' + escapeHtml(d.usage) + '</pre>' +
        '<pre id="cli-sample-code">' + escapeHtml(d.sample) + '</pre>' +
      '</div>' +
      '<p class="bs-stage-desc">' + escapeHtml(d.desc) + '</p>' +
      '<div class="bs-table-wrap"><table class="bs-table"><thead><tr><th>Flag</th><th>Behavior</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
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

  // SSRF Validator (client-side pure-JS mirror of src/fetch.blood — zero network fetches)
  function parseOctet(s) {
    if (!s || s.length > 3 || !/^\d+$/.test(s)) return null;
    const n = Number(s);
    return n <= 255 ? n : null;
  }

  function parseIpv4(host) {
    const parts = host.split('.');
    if (parts.length !== 4) return null;
    const nums = parts.map(parseOctet);
    return nums.some((x) => x === null) ? null : nums;
  }

  function isBlockedIpv4(a, b, c, d) {
    if (a === 0) return 'IPv4 unspecified range (0.0.0.0/8)';
    if (a === 127) return 'IPv4 loopback range (127.0.0.0/8)';
    if (a === 10) return 'IPv4 RFC 1918 private (10.0.0.0/8)';
    if (a === 172 && b >= 16 && b <= 31) return 'IPv4 RFC 1918 private (172.16.0.0/12)';
    if (a === 192 && b === 168) return 'IPv4 RFC 1918 private (192.168.0.0/16)';
    if (a === 169 && b === 254) return 'IPv4 link-local / cloud IMDS (169.254.0.0/16)';
    if (a === 100 && b >= 64 && b <= 127) return 'IPv4 CGNAT (100.64.0.0/10)';
    if (a === 100 && b === 100 && c === 100 && d === 200) return 'Alibaba Cloud IMDS (100.100.100.200)';
    if (a >= 224) return 'IPv4 multicast / reserved (>= 224.0.0.0)';
    return null;
  }

  function parseHexGroup(s) {
    if (!s || s.length > 4 || !/^[0-9a-fA-F]+$/.test(s)) return null;
    return parseInt(s, 16);
  }

  function mappedIpv4Reason(tail) {
    const v4 = parseIpv4(tail);
    if (v4) return isBlockedIpv4(...v4);
    const pair = tail.split(':');
    if (pair.length === 2) {
      const hi = parseHexGroup(pair[0]);
      const lo = parseHexGroup(pair[1]);
      if (hi !== null && lo !== null) {
        return isBlockedIpv4((hi >> 8) & 0xff, hi & 0xff, (lo >> 8) & 0xff, lo & 0xff);
      }
    }
    return 'IPv4-mapped IPv6 tail failed to parse (fail-closed)';
  }

  function isBlockedIpv6(rawHost) {
    const h = rawHost.trim().replace(/^\[|\]$/g, '').toLowerCase();
    if (!h.includes(':')) return null;
    if (h === '::' || h === '::1' || h === '0:0:0:0:0:0:0:0' || h === '0:0:0:0:0:0:0:1') {
      return 'IPv6 unspecified or loopback address';
    }
    if (h.startsWith('::ffff:')) {
      const reason = mappedIpv4Reason(h.slice(7));
      return reason ? 'IPv4-mapped IPv6 -> ' + reason : null;
    }
    if (h.includes(':ffff:')) {
      const parts = h.split(':ffff:');
      if (parts.length === 2) {
        const reason = mappedIpv4Reason(parts[1]);
        return reason ? 'IPv4-mapped IPv6 -> ' + reason : null;
      }
    }
    const g0 = parseHexGroup(h.split(':')[0]);
    if (g0 !== null) {
      if ((g0 & 0xffc0) === 0xfe80) return 'IPv6 link-local (fe80::/10)';
      if ((g0 & 0xfe00) === 0xfc00) return 'IPv6 unique local (fc00::/7)';
      if ((g0 & 0xff00) === 0xff00) return 'IPv6 multicast (ff00::/8)';
    }
    return null;
  }

  function validateUrl(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) return { ok: false, rule: 'validate_url', message: 'URL is empty' };
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { ok: false, rule: 'validate_url', message: "malformed URL '" + trimmed + "'" };
    }
    const scheme = parsed.protocol.replace(/:$/, '').toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') {
      return { ok: false, rule: 'scheme_check', message: "disallowed URL scheme '" + scheme + "' (only http and https allowed)" };
    }
    if (parsed.username || parsed.password) {
      return { ok: false, rule: 'userinfo_check', message: 'credentials in URL are forbidden' };
    }
    const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (!host) {
      return { ok: false, rule: 'validate_host_ssrf', message: 'SSRF guard: URL host is empty' };
    }
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
      return { ok: false, rule: 'local_host', message: "SSRF guard: blocked local host '" + parsed.hostname + "'" };
    }
    const v4 = parseIpv4(host);
    if (v4) {
      const r4 = isBlockedIpv4(...v4);
      if (r4) return { ok: false, rule: 'is_blocked_ipv4', message: 'SSRF guard: ' + r4 };
      return { ok: true, rule: 'validate_url', message: 'public IPv4 literal allowed (redirect hops still re-checked)' };
    }
    const r6 = isBlockedIpv6(host);
    if (r6) return { ok: false, rule: 'is_blocked_ipv6', message: 'SSRF guard: ' + r6 };
    return { ok: true, rule: 'validate_url', message: "allowed host '" + parsed.hostname + "' — scheme '" + scheme + "' verified; 30x hops re-validated without curl -L" };
  }

  const ssrfInput = document.getElementById('ssrf-input');
  const ssrfVerdict = document.getElementById('ssrf-verdict');

  function updateSsrf(val) {
    if (!ssrfVerdict) return;
    const res = validateUrl(val);
    ssrfVerdict.setAttribute('data-verdict', res.ok ? 'allowed' : 'blocked');
    ssrfVerdict.innerHTML =
      '<div class="bs-verdict-top">' +
        '<span class="bs-verdict-badge">' + (res.ok ? 'ALLOWED' : 'BLOCKED') + '</span>' +
        '<span class="bs-verdict-rule">rule // ' + escapeHtml(res.rule) + ' · client-side mirror</span>' +
      '</div>' +
      '<p class="bs-verdict-msg">' + escapeHtml(res.message) + '</p>';
  }

  if (ssrfInput && ssrfVerdict) {
    updateSsrf(ssrfInput.value);
    ssrfInput.addEventListener('input', () => {
      document.querySelectorAll('#ssrf-presets .bs-preset-btn').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-url') === ssrfInput.value.trim()));
      });
      updateSsrf(ssrfInput.value);
    });
    document.querySelectorAll('#ssrf-presets .bs-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const u = btn.getAttribute('data-url') || '';
        ssrfInput.value = u;
        document.querySelectorAll('#ssrf-presets .bs-preset-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        updateSsrf(u);
      });
    });
  }

  const MODULES = [
    ['hemodoc.text', 'core', 'UTF-8 helpers: slugs, Latin-1 folding, newline/control sanitizing.', 'src/text.blood'],
    ['hemodoc.json', 'core', 'RFC 8259 writers (JsonObj, FieldSep) and borrowing std.json.Value readers.', 'src/json.blood'],
    ['hemodoc.pdf', 'extract', 'Pure-Blood bloodletting@v0.1.1 inspection, extract_pdf_bytes, and PdfExtractor.Native.', 'src/pdf.blood'],
    ['hemodoc.doc', 'extract', 'Pages, noise stripping, heading detection, extract_document.', 'src/doc.blood'],
    ['hemodoc.fetch', 'network', 'Per-hop SSRF HTTP GET (fetch_bytes, fetch_pdf_bytes, DownloadOptions, download_file).', 'src/fetch.blood'],
    ['hemodoc.crawl', 'network', 'RFC 9309 robots.txt, HTML link discovery, bounded BFS crawl.', 'src/crawl.blood'],
    ['hemodoc.export', 'export', 'JSON, JSONL, and Markdown encoders for documents, crawls, assessments.', 'src/export.blood'],
    ['hemodoc.manifest', 'batch', 'Generic batch job list (parse_manifest, filter_jobs).', 'src/manifest.blood'],
    ['hemodoc.pipeline', 'batch', 'Offline-testable fetch -> extract -> parse batch runner.', 'src/pipeline.blood'],
    ['hemodoc.structured.types', 'parse', 'Assessment, ParseConfig, KeywordRule, NoiseConfig, EN/PT presets.', 'src/structured/types.blood'],
    ['hemodoc.structured.classifier', 'parse', 'Pluggable ItemClassifier (Noop default, weighted KeywordRules).', 'src/structured/classifier.blood'],
    ['hemodoc.structured.answer_key', 'parse', 'KeyLayout.Auto, explicit key layouts, merge_answer_keys.', 'src/structured/answer_key.blood'],
    ['hemodoc.structured.true_false', 'parse', 'True/False booklet parser (EN and Portuguese C/E presets).', 'src/structured/true_false.blood'],
    ['hemodoc.structured.multiple_choice', 'parse', 'Multiple-choice booklet parser with split-booklet support.', 'src/structured/multiple_choice.blood']
  ];

  const moduleGrid = document.getElementById('module-grid');
  const moduleSearch = document.getElementById('module-search');
  const moduleCount = document.getElementById('module-count');

  function renderModules(query) {
    if (!moduleGrid || !moduleCount) return;
    const q = (query || '').trim().toLowerCase();
    const filtered = !q
      ? MODULES
      : MODULES.filter((row) => (row[0] + ' ' + row[1] + ' ' + row[2] + ' ' + row[3]).toLowerCase().includes(q));
    moduleCount.textContent = filtered.length + ' / ' + MODULES.length;
    moduleGrid.innerHTML = filtered
      .map((row) =>
        '<article class="bs-module-card">' +
          '<div class="bs-module-head"><span class="bs-module-name">' + escapeHtml(row[0]) + '</span><span class="bs-module-tag">' + escapeHtml(row[1]) + '</span></div>' +
          '<p class="bs-module-desc">' + escapeHtml(row[2]) + '</p>' +
          '<span class="bs-module-file">' + escapeHtml(row[3]) + '</span>' +
        '</article>'
      )
      .join('');
  }
  renderModules('');
  if (moduleSearch) {
    moduleSearch.addEventListener('input', () => renderModules(moduleSearch.value));
  }
})();

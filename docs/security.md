# Security model & limitations

`hemodoc` is built for fetching public documents safely without smuggling secrets or touching internal networks.

## Per-hop SSRF defenses (`hemodoc.fetch.validate_url`)

Every initial URL **and every 30x redirect `Location` target** runs through `validate_url` before a request is issued:

| Category | Blocked rule |
| --- | --- |
| Schemes | Anything other than `http` or `https` (e.g. `file://`, `ftp://`, `gopher://`) |
| Credentials | Any URL with embedded `userinfo` (`user:pass@host`) |
| Hostnames | Empty host, `localhost`, `*.localhost`, `*.local` |
| IPv4 | Unspecified (`0.0.0.0/8`), loopback (`127.0.0.0/8`), RFC 1918 (`10/8`, `172.16/12`, `192.168/16`), link-local (`169.254/16`), CGNAT (`100.64/10`), Alibaba IMDS (`100.100.100.200`), multicast & reserved (`>= 224.0.0.0`) |
| IPv6 | Unspecified (`::`), loopback (`::1`), link-local (`fe80::/10`), ULA (`fc00::/7`), multicast (`ff00::/8`) |
| IPv4-mapped IPv6 | Both dotted (`::ffff:127.0.0.1`) and hex (`::ffff:7f00:1`) tails checked against IPv4 rules; unparseable mapped tails fail closed |

## Redirect handling

`HttpTransport.CurlCli` invokes system `curl` **without `-L`** and enforces `--proto =https,http` and `--proto-redir =https,http`. When a `301`, `302`, `303`, `307`, or `308` response arrives:

1. `fetch_bytes` checks the hop counter against `max_redirects` (default `10`).
2. Requires a non-empty `Location` header and resolves it relative to the current URL.
3. Re-runs `validate_url` on the resolved target before making the next GET.

## Crawling & politeness

- **User-Agent:** `Hemodoc/0.1 (+https://github.com/PauloFranco/hemodoc)` (`hemodoc.fetch.DEFAULT_USER_AGENT`).
- **robots.txt:** RFC 9309 subset supporting exact `User-agent` group or `*`, longest matching prefix, with `Allow` beating `Disallow` on equal length.
- **No secrets or evasion:** no cookies, credentials, CAPTCHA bypass, or cloud API exfiltration.
- **Body caps:** `max_body_bytes` defaults to `33_554_432` bytes (32 MiB), enforced both via `curl --max-filesize` and after reading the body.

## TLS posture

> [!WARNING]
> Blood's own pre-alpha TLS stack is **TLS 1.3-only and unaudited**. Do not use it for production public downloads.

Live public downloads use `HttpTransport.CurlCli`, which relies on system `curl` (TLS 1.2 and 1.3). When the network is untrusted or unavailable, run with `--offline` against a pre-populated inbox directory or provide `HttpTransport.Mock` / `HttpTransport.Unavailable`.

## PDF limitations

- **Encrypted PDFs (`/Encrypt`):** owner/user-password PDFs are out of scope. `inspect_pdf_bytes` flags encryption.
- **Scanned / image-only PDFs:** `bloodletting` does not run OCR on raster pages.
- **Pre-flight inspection:** run `hemodoc inspect <file.pdf> --format json` (backed by `bloodletting.inspect`) to report encryption status, exact xref/ObjStm page count, and `/ToUnicode` usage before extraction.

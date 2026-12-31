# Quickstart

`hemodoc` `0.3.1` targets Blood **`0.0.28`** (`workspace.blood` pins `toolchain: "0.0.28"`). Native tests and `blood build` require **Clang 16+** and **LLD**; the VM engine does not.

Supported development platforms: **WSL2 / Linux x86-64** (primary) and **macOS arm64**. On Windows hosts, run Blood inside WSL2.

## 1. Install Blood `0.0.28`

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28
export PATH="$HOME/.blood/bin:$HOME/.local/bin:$PATH"
blood --version
```

## 2. Import as a library

The repository root package is the importable library (`name: "hemodoc"`, no `entry:`):

```sh
blood pkg add github:PauloFranco/hemodoc@v0.3.1 --caps Fs,Process
```

Or add the dependency directly in `package.blood`:

```blood
Dep {
    name: "hemodoc"
    source: .Git { url: "https://github.com/PauloFranco/hemodoc.git", tag: "v0.3.1" }
    caps: [.Fs, .Process]
}
```

Our companion [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) PDF engine resolves transitively with `caps: []`. Grant `.Fs` and `.Process` when using `HttpTransport.CurlCli` for live HTTP(S) downloads. Native PDF extraction (`PdfExtractor.Native`) needs only `.Fs`, and `extract_pdf_bytes` requires zero host capabilities. Offline tests stay completely network-free with `HttpTransport.Mock` and `PdfExtractor.Stub`.

## 3. Build the CLI & examples

From the repository root:

```sh
blood check
blood lint
blood test --engine vm
blood test
blood build hemodoc_cli.main --release
```

Build and smoke-test the example consumer packages:

```sh
blood build basic_consumer.main -o /tmp/bc-smoke && /tmp/bc-smoke
blood build concurso_adapter.main -o /tmp/ca-smoke && /tmp/ca-smoke
```

> `blood lint` passes with `ok: 0 lint findings`, enforced strictly in CI.

## 4. Built-in pure-Blood PDF extraction (`bloodletting`)

No external PDF binary is required. `hemodoc` depends on our pure-Blood [`bloodletting@v0.1.1`](https://github.com/PauloFranco/bloodletting) PDF engine (`caps: []`), which resolves transitively through `blood pkg`.

- Use `hemodoc.pdf.extract_pdf_bytes(bytes)` for pure in-memory extraction (zero host capabilities).
- Use `hemodoc.pdf.PdfExtractor.Native` (`needs { std.sys.Fs }`, no `std.sys.Process`) for reading PDFs from disk — this is the CLI default when `--from-text` is omitted.
- Use `--from-text` (reads `.txt`) and `--offline` (local inbox only) to skip PDF parsing completely.

## Next steps

- [Library API](library.md) — module signatures and service wiring
- [CLI reference](cli.md) — subcommands, flags, exit codes, and offline fixture smoke
- [Architecture](architecture.md) — pipeline stages and batch manifest design

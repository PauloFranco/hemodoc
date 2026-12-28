# Quickstart

`hemodoc` `0.2.0` targets Blood **`0.0.25`** (`workspace.blood` pins `toolchain: "0.0.25"`). Native tests and `blood build` require **Clang 16+** and **LLD**; the VM engine does not.

Supported development platforms: **WSL2 / Linux x86-64** (primary) and **macOS arm64**. On Windows hosts, run Blood inside WSL2.

## 1. Install Blood `0.0.25`

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.25
export PATH="$HOME/.blood/bin:$HOME/.local/bin:$PATH"
blood --version
```

## 2. Import as a library

The repository root package is the importable library (`name: "hemodoc"`, no `entry:`):

```sh
blood pkg add github:PauloFranco/hemodoc@v0.2.0 --caps Fs,Process
```

Or add the dependency directly in `package.blood`:

```blood
Dep {
    name: "hemodoc"
    source: .Git { url: "https://github.com/PauloFranco/hemodoc.git", tag: "v0.2.0" }
    caps: [.Fs, .Process]
}
```

Grant `.Fs` and `.Process` because `HttpTransport.CurlCli` and `PdfExtractor.BpdfCli` spawn external binaries and read files. Offline tests can stay network-free by providing `HttpTransport.Mock` and `PdfExtractor.Stub`.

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

## 4. Install optional PDF backend (`sn41lz/bpdf`)

Blood's built-in `pkg/pdf` text extractor is ASCII single-byte only and returns `Error.Unsupported` on Type0, Type3, embedded, or `/ToUnicode` fonts. For live PDF text extraction, build MIT [`sn41lz/bpdf`](https://github.com/sn41lz/bpdf):

```sh
git clone https://github.com/sn41lz/bpdf.git /tmp/bpdf
mkdir -p "$HOME/.local/bin"
# sn41lz/bpdf may pin an older toolchain; override when building on 0.0.25:
cd /tmp/bpdf && BLOOD_TOOLCHAIN=local blood check \
    && BLOOD_TOOLCHAIN=local blood build --release -o "$HOME/.local/bin/bpdf"
```

Pass a custom path at runtime with `--bpdf-bin <path>`, or skip PDF extraction entirely with `--from-text` (reads `.txt`) and `--offline` (local inbox only).

## Next steps

- [Library API](library.md) — module signatures and service wiring
- [CLI reference](cli.md) — subcommands, flags, exit codes, and offline fixture smoke
- [Architecture](architecture.md) — pipeline stages and batch manifest design

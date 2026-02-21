import textwrap

OUT_PATH = "/Users/vincent/Documents/GitHub/NotionDoc/output/pdf/notiondoc-app-summary.pdf"


def escape_pdf_text(s: str) -> str:
    return s.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def add_wrapped(lines, text, kind="body", width=98):
    wrapped = textwrap.wrap(text, width=width, break_long_words=False, break_on_hyphens=False)
    for w in wrapped:
        lines.append((kind, w))


def build_lines():
    lines = []
    lines.append(("title", "NotionDoc - One-Page App Summary"))
    lines.append(("meta", "Source basis: README.en.md; docs/en/architecture.md; apps/desktop/README.md; package.json; src/*.ts"))
    lines.append(("sp", ""))

    lines.append(("h", "What it is"))
    add_wrapped(lines, "NotionDoc is a TypeScript app centered on a CLI that syncs local .md, .txt, and .json files into Notion pages.")
    add_wrapped(lines, "The repo also includes a desktop UI scaffold that calls a local HTTP API backed by shared core services.")
    lines.append(("sp", ""))

    lines.append(("h", "Who it's for"))
    lines.append(("body_bold", "Primary persona: Not found in repo."))
    add_wrapped(lines, "Inferred from behavior: people who maintain local files and publish them into Notion.")
    lines.append(("sp", ""))

    lines.append(("h", "What it does"))
    features = [
        "Scans configured project folders using include/exclude glob rules.",
        "Converts Markdown, plain text, and JSON into Notion block payloads.",
        "Creates new Notion pages or updates existing ones under a configured parent page.",
        "Detects changes with per-file SHA256 hashes and skips unchanged files by default.",
        "Supports --dry-run simulation and --force updates from the CLI sync command.",
        "Stores config, OAuth token, and sync state in local data files for repeatable runs.",
        "Provides a desktop scaffold (React + local HTTP server) with Auth, Projects, Sync, and Status routes.",
    ]
    for b in features:
        add_wrapped(lines, f"- {b}")
    lines.append(("sp", ""))

    lines.append(("h", "How it works (repo-backed architecture)"))
    arch = [
        "Entry points: src/index.ts (CLI) and apps/desktop/server.mjs (desktop backend API).",
        "Core services: AuthService, ProjectConfigService, SyncService, StatusService (src/core/services).",
        "Sync pipeline: FileScanner -> FileProcessor -> converters -> PageCreator/NotionClient -> state write.",
        "State/data: data/config.json (projects), data/tokens.json (OAuth), data/sync-state.json (hash + page IDs).",
        "Notion write strategy: batches of 100 blocks with ~350 ms delay between batches.",
    ]
    for b in arch:
        add_wrapped(lines, f"- {b}")
    add_wrapped(lines, "Data flow: CLI/API request -> token resolution -> project selection -> file scan/hash -> convert blocks -> create/update page -> persist sync state.", kind="body_i")
    lines.append(("sp", ""))

    lines.append(("h", "How to run (minimal)"))
    run_steps = [
        "At repo root: npm install && npm run build",
        "Create env file: cp .env.example .env",
        "Authenticate: set NOTION_TOKEN in .env OR run notiondoc auth login",
        "Configure one project: notiondoc config add",
        "Test first: notiondoc sync --dry-run, then run notiondoc sync",
    ]
    for b in run_steps:
        add_wrapped(lines, f"- {b}")

    lines.append(("sp", ""))
    lines.append(("meta", "Generated from repository evidence only"))
    return lines


def style_for(kind):
    if kind == "title":
        return ("F2", 16, 18)
    if kind == "meta":
        return ("F1", 8.7, 11)
    if kind == "h":
        return ("F2", 11.8, 14)
    if kind == "body_bold":
        return ("F2", 9.7, 12)
    if kind == "body_i":
        return ("F3", 9.6, 12)
    if kind == "sp":
        return ("F1", 9.7, 5)
    return ("F1", 9.7, 12)


def build_content_stream(lines, x=42, start_y=760):
    cmds = ["BT"]
    y = start_y
    for kind, text in lines:
        font, size, leading = style_for(kind)
        if kind == "sp":
            y -= leading
            continue
        safe = escape_pdf_text(text)
        cmds.append(f"/{font} {size} Tf")
        cmds.append(f"1 0 0 1 {x} {y} Tm")
        cmds.append(f"({safe}) Tj")
        y -= leading
    cmds.append("ET")
    return "\n".join(cmds).encode("latin-1", "replace")


def build_pdf(path):
    lines = build_lines()
    stream = build_content_stream(lines)

    objects = []
    objects.append(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    objects.append(b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n")
    objects.append(
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >> >> /Contents 4 0 R >>\nendobj\n"
    )
    objects.append(f"4 0 obj\n<< /Length {len(stream)} >>\nstream\n".encode("ascii") + stream + b"\nendstream\nendobj\n")
    objects.append(b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")
    objects.append(b"6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n")
    objects.append(b"7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>\nendobj\n")

    header = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"
    xref_positions = [0]
    out = bytearray(header)

    for obj in objects:
        xref_positions.append(len(out))
        out.extend(obj)

    xref_start = len(out)
    out.extend(f"xref\n0 {len(xref_positions)}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for pos in xref_positions[1:]:
        out.extend(f"{pos:010d} 00000 n \n".encode("ascii"))

    out.extend(
        f"trailer\n<< /Size {len(xref_positions)} /Root 1 0 R >>\nstartxref\n{xref_start}\n%%EOF\n".encode("ascii")
    )

    with open(path, "wb") as f:
        f.write(out)


if __name__ == "__main__":
    build_pdf(OUT_PATH)
    print(OUT_PATH)

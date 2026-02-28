import textwrap
from pathlib import Path

OUT_PATH = Path('/Users/vincent/Documents/GitHub/NotionDoc/output/pdf/notiondoc-one-page-summary.pdf')


def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def wrap_line(text: str, width: int = 96):
    return textwrap.wrap(text, width=width, break_long_words=False, break_on_hyphens=False)


def build_lines():
    lines = []
    lines.append(('title', 'NotionDoc - One-Page Summary'))
    lines.append(('meta', 'Evidence: README.en.md, docs/en/architecture.md, package.json, src/*, apps/desktop/*'))
    lines.append(('sp', ''))

    lines.append(('h', 'What it is'))
    for t in wrap_line('NotionDoc is a TypeScript app centered on a CLI that syncs local documentation files into structured Notion pages.'):
        lines.append(('body', t))
    for t in wrap_line('It is built to keep repository docs and Notion content aligned, with optional bidirectional sync back to local markdown.'):
        lines.append(('body', t))
    lines.append(('sp', ''))

    lines.append(('h', "Who it's for"))
    for t in wrap_line('Primary persona: engineering teams maintaining docs in Git while sharing and collaborating with non-technical stakeholders in Notion.'):
        lines.append(('body', t))
    lines.append(('sp', ''))

    lines.append(('h', 'What it does'))
    features = [
        'Smart delta sync using per-file SHA256 hashes (sync changed files, skip unchanged).',
        'Pushes local markdown, text, and JSON content to Notion pages via dedicated converters.',
        'Optional bidirectional mode pulls Notion edits/new pages back to local files.',
        'Detects file renames/moves to preserve page continuity in Notion.',
        'Supports watch mode, dry run, force sync, comments import, and JSON/report outputs.',
        'Persists config, OAuth token, sync state, and user cache for repeatable runs.',
        'Includes a desktop companion (React + local HTTP server) exposing auth, projects, sync, and status APIs.',
    ]
    for item in features:
        for t in wrap_line(f'- {item}'):
            lines.append(('body', t))
    lines.append(('sp', ''))

    lines.append(('h', 'How it works (repo-backed architecture)'))
    arch = [
        'CLI/API entry: src/cli/program.ts and apps/desktop/server.mjs parse requests and route to core services.',
        'Core services: AuthService, ProjectConfigService, SyncService, and StatusService orchestrate app behavior.',
        'Sync pipeline: FileScanner -> RenameDetector -> FileProcessor -> converters -> NotionClient/PageCreator.',
        'Data flow: request -> token resolution -> project config -> scan/hash -> convert -> create/update -> save sync state.',
        'State storage: ~/.config/notiondoc/config.json, tokens.json, sync-state.json, users-cache.json.',
    ]
    for item in arch:
        for t in wrap_line(f'- {item}'):
            lines.append(('body', t))
    lines.append(('sp', ''))

    lines.append(('h', 'How to run (minimal)'))
    steps = [
        'Clone and build: git clone <repo> && cd NotionDoc && npm install && npm run build',
        'Authenticate: notiondoc auth login (or set NOTION_TOKEN in .env).',
        'Initialize config: notiondoc config init',
        'Run first sync safely: notiondoc sync --dry-run',
        'Run actual sync: notiondoc sync',
    ]
    for item in steps:
        for t in wrap_line(f'- {item}'):
            lines.append(('body', t))

    lines.append(('sp', ''))
    lines.append(('meta', "Items marked 'Not found in repo': None."))
    return lines


def style(kind: str):
    if kind == 'title':
        return ('F2', 15.5, 18)
    if kind == 'h':
        return ('F2', 11.2, 13.5)
    if kind == 'meta':
        return ('F1', 8.3, 10)
    if kind == 'sp':
        return ('F1', 8.0, 4.5)
    return ('F1', 9.2, 11)


def build_stream(lines, x=40, y0=770):
    y = y0
    cmds = ['BT']
    for kind, text in lines:
        font, size, leading = style(kind)
        if kind == 'sp':
            y -= leading
            continue
        cmds.append(f'/{font} {size} Tf')
        cmds.append(f'1 0 0 1 {x} {y:.1f} Tm')
        cmds.append(f'({esc(text)}) Tj')
        y -= leading
    cmds.append('ET')
    return '\n'.join(cmds).encode('latin-1', 'replace'), y


def build_pdf(path: Path):
    lines = build_lines()
    stream, final_y = build_stream(lines)
    if final_y < 28:
        raise RuntimeError(f'Content overflow detected (final y={final_y:.1f})')

    objs = []
    objs.append(b'1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
    objs.append(b'2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')
    objs.append(b'3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>\nendobj\n')
    objs.append(f'4 0 obj\n<< /Length {len(stream)} >>\nstream\n'.encode() + stream + b'\nendstream\nendobj\n')
    objs.append(b'5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n')
    objs.append(b'6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n')

    out = bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')
    xref = [0]
    for obj in objs:
        xref.append(len(out))
        out.extend(obj)

    xref_start = len(out)
    out.extend(f'xref\n0 {len(xref)}\n'.encode())
    out.extend(b'0000000000 65535 f \n')
    for pos in xref[1:]:
        out.extend(f'{pos:010d} 00000 n \n'.encode())
    out.extend(f'trailer\n<< /Size {len(xref)} /Root 1 0 R >>\nstartxref\n{xref_start}\n%%EOF\n'.encode())

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(out)
    return final_y


if __name__ == '__main__':
    y = build_pdf(OUT_PATH)
    print(str(OUT_PATH))
    print(f'final_y={y:.1f}')

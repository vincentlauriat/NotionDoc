<p align="center">
  <img src="docs/assets/banner.png" alt="NotionDoc Banner" width="800">
</p>

# 🚀 NotionDoc

**Synchronize your knowledge, effortlessly.**

NotionDoc is a powerful TypeScript CLI that transforms your local file structure into a sleek, organized, and always up-to-date Notion documentation space. It bridges the gap between technical documentation stored in Git and non-technical stakeholders.

[![GitHub license](https://img.shields.io/github/license/vincentlauriat/NotionDoc)](https://github.com/vincentlauriat/NotionDoc/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/vincentlauriat/NotionDoc)](https://github.com/vincentlauriat/NotionDoc/stargazers)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

---

## 💡 Why NotionDoc?

In a **Spec Driven Development (SDD)** workflow, tools like **Bmad** or **SpecKit** generate rich documentation directly from the code. However, for non-IT team members, reading documentation in a Git repository is not intuitive.

NotionDoc solves this by:
*   **Accessibility**: Syncing your Git specs to a Notion page accessible to everyone.
*   **Collaboration**: Allowing business stakeholders to read and edit documentation in Notion.
*   **Consistency**: Thanks to bidirectional sync, feedback made in Notion can be synced back to your repository.

## ✨ Key Features

*   **📂 Smart Synchronization**: Scans your folders and only syncs what changed using robust SHA256 hash detection.
*   **🖼️ Premium Layout**: Your Notion pages are automatically beautified with thematic covers, breadcrumbs, and metadata banners.
*   **🔄 Bidirectional**: Edit your Markdown on Notion and pull changes back locally with a single command.
*   **📸 Local Image Management**: Your local images are automatically hosted on ImgBB and embedded into your Notion pages.
*   **📦 Multi-format**: Native support for Markdown, plain text, and JSON (with smart conversion to Notion tables).
*   **🔍 Built-in Diagnostic**: A `check` command to validate your configuration and access in a blink.

---

## 🛠️ Quick Installation

```bash
# Clone the project
git clone https://github.com/vincentlauriat/NotionDoc.git
cd NotionDoc

# Install dependencies
npm install

# Build the project
npm run build

# (Optional) Link the command globally
npm link
```

---

## 🚀 Get Started in 3 Steps

1.  **Authentication**:
    ```bash
    notiondoc auth login
    ```
2.  **Configuration**: Initialize a project in your current directory:
    ```bash
    notiondoc config init
    ```

    Then update settings without touching JSON files:

    ```bash
    notiondoc config set local enableToc true
    notiondoc config set local syncDirection bidirectional
    notiondoc config set local filePatterns "**/*.md,**/*.txt"
    ```
3.  **Synchronization**:
    ```bash
# Standard synchronization
notiondoc sync

# Watch Mode (real-time)
notiondoc sync --watch

# Force update (overwrites Notion)
notiondoc sync --force
```

---

## 🎨 Visual Experience in Notion

NotionDoc doesn't just copy text. It creates a full **reading experience**:

*   **Thematic Covers**: An Unsplash image is chosen based on the file type (or folder).
*   **Status Banners**: A colored callout indicates the file source and last sync time.
*   **Breadcrumbs**: Easy navigation between your folders directly from Notion.
*   **JSON Tables**: Your JSON object lists become real Notion databases/tables.

---

## ⚙️ Advanced Configuration

In your `.env` file:

```env
NOTION_TOKEN=secret_xxx       # Your integration token
IMGBB_API_KEY=xxx            # Optional: For image hosting
```

To ignore specific files, simply create a `.notiondocignore` file at the root of your project.

---

## 🗺️ Architecture & Concepts

NotionDoc is designed to be modular and extensible:

- **SyncEngine**: The core detection and decision logic (push/pull/skip/conflict).
- **FileProcessor**: Transforms physical files into Notion structures.
- **ConfigManager**: Resolves local (`.notiondoc.json`) and global configuration.
- **CommentReader**: Fetches Notion comments (page-level and inline) and resolves author names.
- **UserCache**: Persistent Notion user cache (`~/.config/notiondoc/users-cache.json`, 24h TTL).
- **RenameDetector**: Detects file renames/moves to preserve Notion page history.
- **WatchEngine**: Watches the filesystem and triggers sync in real-time.

**`notiondoc sync` options:**

- `--watch`, `-w`: Monitors local changes and syncs in real-time
- `--force`, `-f`: Ignores hashes and pushes everything to Notion
- `--bidirectional`, `-b`: Enables downstream sync from Notion → local
- `--no-archive`: Disables automatic archiving of orphan Notion pages
- `--with-comments`: Fetches Notion comments (page and inline) and appends them to local Markdown files
- `--report [path]`: Writes a Markdown sync report after each run (default: `sync-report.md`)
- `--json`: Structured JSON output, silences all logs (useful for CI/CD pipelines)

**Other commands:**

- `notiondoc export [project]`: Pulls all Notion content → local without pushing local files
- `notiondoc open <file>`: Opens the corresponding Notion page in the default browser

## 🤖 CI/CD Automation

### GitHub Actions

You can automate synchronization on every `git push` by adding a `.github/workflows/sync-notion.yml` file:

```yaml
name: Sync to Notion
on:
  push:
    branches: [main]
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm install && npm run build
      - run: node dist/index.js sync
        env:
          NOTION_TOKEN: ${{ secrets.NOTION_TOKEN }}
          IMGBB_API_KEY: ${{ secrets.IMGBB_API_KEY }}
```

> [!IMPORTANT]
> Don't forget to add `NOTION_TOKEN` and `IMGBB_API_KEY` to your repository's **Secrets** (Settings > Secrets and variables > Actions).

### GitLab CI/CD

A ready-to-use `.gitlab-ci.yml` is provided at the project root. Copy it into your GitLab repository:

```yaml
default:
  image: node:20-alpine
stages:
  - sync
cache:
  key: ${CI_COMMIT_REF_SLUG}-node
  paths: [node_modules/]
  policy: pull-push
workflow:
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_PIPELINE_SOURCE == "web"
sync-to-notion:
  stage: sync
  script:
    - npm ci
    - npm run build
    - node dist/index.js sync
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: on_success
    - if: $CI_PIPELINE_SOURCE == "web"
      when: manual
```

> [!IMPORTANT]
> Add `NOTION_TOKEN` and `IMGBB_API_KEY` to your GitLab project's CI/CD variables (Settings > CI/CD > Variables), marking them as **masked**.
> [!NOTE]
> For more technical details, check the [Architecture Documentation](docs/architecture.md).

---

## 🚀 Roadmap

Find all future ideas in the [TODOS.md](TODOS.md) file:

- [ ] Block-level Notion diffing (avoid full content replacement on each update).
- [ ] Parallel ImgBB uploads to reduce sync time on image-heavy docs.
- [ ] ImgBB cache by image hash (avoid re-uploading an already published image).
- [ ] Notion token encryption via system keychain (`keytar`).
- [ ] Notion → local webhook for automatic pull on Notion-side changes.

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/vincentlauriat">Vincent</a>
</p>

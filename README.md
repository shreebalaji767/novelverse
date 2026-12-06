# NovelVerse

**A free, static light-novel reading and publishing platform.**

[![Live site](https://img.shields.io/badge/Live%20site-NovelVerse-7c5ce7)](https://shreebalaji767.github.io/novelverse/)
[![Hosting](https://img.shields.io/badge/Hosting-GitHub%20Pages-222222)](https://pages.github.com/)
[![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-f1c40f)](#technology-and-architecture)

NovelVerse is a browser-based home for discovering and reading light novels, keeping a personal reading shelf, exploring character and world encyclopedias, and preparing new series for publication. The project is intentionally built as a static website and is designed to run on free GitHub Pages hosting.

| | |
|---|---|
| **Live website** | https://shreebalaji767.github.io/novelverse/ |
| **Source repository** | https://github.com/shreebalaji767/novelverse |
| **Production branch** | `main` |
| **Deployment** | GitHub Pages via GitHub Actions |
| **Application stack** | HTML, CSS and vanilla JavaScript |

## Published catalogue

The current catalogue contains **4 completed series**, with chapter totals recorded in the series metadata.

| Series | Status | Catalogue chapter count |
|---|---:|---:|
| [I Was Kicked Out for Being a Fake Heiress. Why Is an Entire Dynasty Looking for Me?](https://shreebalaji767.github.io/novelverse/series.html?id=fake-heiress-aurelius-dynasty) | Completed | 230 |
| [The Villainess Is Too Lazy to Destroy the World](https://shreebalaji767.github.io/novelverse/series.html?id=villainess-lazy-to-destroy-world) | Completed | 103 |
| [The Empress Has Resigned! The Villainous Eldest Daughter Has Divided the Family Fortune and Left!](https://shreebalaji767.github.io/novelverse/series.html?id=empress-resigned-villainous-eldest-daughter) | Completed | 280 |
| [The Superhero Association Thinks I'm a Villain](https://shreebalaji767.github.io/novelverse/series.html?id=superhero-association-thinks-im-a-villain) | Completed | 170 |

Chapter totals above follow each series' published metadata; separately listed epilogues may be included or excluded from a series' count. The Empress series keeps chapter records nested in its series metadata, while other series may use the central chapter index; the Reader supports both layouts.

## What the platform includes

- **Novel discovery:** browse the public catalogue, search series and filter by publication status.
- **Series pages:** read series descriptions and browse their volumes and chapters, with related character and world information.
- **Reading room:** adjustable text size and reading width, bookmarks, saved reading position, progress and chapter navigation.
- **My Library:** maintain a private, device-local shelf of saved series and view reading statistics.
- **Backup and restore:** export supported personal data to JSON and import a validated backup using merge behavior.
- **Character encyclopedia:** search character profiles and explore their details and chapter appearances.
- **World encyclopedia:** explore settings, locations, organizations and timeline entries.
- **Release calendar:** view published release information and announcements.
- **Publishing Studio:** prepare series metadata and chapter packages, validate drafts, and export a publishing package.
- **Installable/offline experience:** browser-supported installation and a service-worker-cached application shell.

## Pages and navigation

| Destination | Page | Purpose |
|---|---|---|
| Home | `index.html` | Landing page and featured series |
| Novels | `novels.html` | Public catalogue, search and filters |
| Series | `series.html?id=<series-id>` | Series details, volumes and chapters |
| Reader | `reader.html` | Chapter reading experience |
| Characters | `characters.html` | Character directory |
| Character profile | `character.html?id=<character-id>` | Individual character details |
| Worlds | `worlds.html` | World directory |
| World profile | `world.html?id=<world-id>` | Individual world details |
| My Library | `my-library.html` | Personal saved shelf and backup tools |
| Release calendar | `calendar.html` | Release dates and announcements |
| Publishing Studio | `publish.html` | Local content preparation and export |
| About | `about.html` | Platform information and policies |

The shared navigation is managed by `js/core/site.js`. The legacy `library.html` route is retained for compatibility; **Novels** is the public catalogue and **My Library** is the reader's personal shelf.

## Technology and architecture

NovelVerse is deliberately a static, client-side application.

| Area | Implementation |
|---|---|
| User interface | HTML, CSS and vanilla JavaScript |
| Series and chapter metadata | Repository-hosted JSON |
| Chapter content | Repository-hosted Markdown, HTML or text files |
| Character and world data | JSON catalogues |
| Reader preferences and progress | Browser `localStorage` |
| Offline application shell | Service Worker and Cache API |
| Personal-data portability | User-controlled JSON export/import |
| Hosting and deployment | GitHub Pages and GitHub Actions |

### Static-first project rules

To keep the site free, portable and compatible with GitHub Pages:

- Do not add a database, backend, server-side functions or hosted user-data service.
- Do not add account registration, authentication providers or cross-device account sync.
- Do not add paid APIs, subscriptions, advertising networks or other paid services.
- Keep public novels and metadata in version-controlled repository files.
- Keep personal reading data in the reader's browser.
- Preserve existing storage formats and published content when changing application code.

### Privacy and local data

My Library, bookmarks, reading progress and reader preferences are stored in the current browser profile. They are not automatically synchronized between devices and are not uploaded to the repository. Readers can export supported data as a JSON backup and import it on another device.

Browser storage may be removed by browser settings, private browsing sessions or device cleanup. Export backups periodically if the saved data is important. Only import backup files from sources you trust.

Current storage keys include:

- `novelverse.myLibrary.v1` — saved series.
- `novelverse.reader.v1` — reader preferences, bookmarks and progress.
- `novelverse.publisherDraft.v1` — local Publishing Studio drafts.

## Reading and offline behavior

The Reader provides:

- Adjustable text size and reading-column width.
- Bookmarks and saved reading position.
- Chapter progress and previous/next navigation.
- Local persistence of supported reader preferences.

The web app manifest and service worker enable installation where supported by the browser. The service worker precaches the application shell, release and announcement data, and the Fake Heiress series chapter files. Other chapter files are cached after they are fetched successfully. Offline access to every chapter is not guaranteed; a chapter is available offline only after its file has been cached on that device.

## Publishing with the Studio

Open [Publishing Studio](https://shreebalaji767.github.io/novelverse/publish.html) to prepare a series package locally.

The Studio supports:

1. Series information such as ID, title, author, synopsis, status, genres and tags.
2. Volume and chapter metadata.
3. Markdown chapter content.
4. Optional character and world data.
5. Draft saving and package import.
6. Pre-publication validation.
7. Exporting a JSON package containing publishing data and chapter file paths/content.

**The Studio does not publish directly.** It does not connect to GitHub, upload files, create commits or deploy the website. Drafts remain in the current browser until exported. Never enter GitHub passwords, access tokens or other credentials into the Studio.

### Manual publishing workflow

1. Prepare the series and chapter content in Publishing Studio.
2. Run the Studio's validation and export the package.
3. Review the exported package and keep a backup.
4. Add chapter files under `chapters/<series-id>/`, following the paths in the package.
5. Merge the new series into `data/novels.json`; merge related records into `data/characters.json` and `data/worlds.json` when applicable.
6. Update `data/chapters.json` and any relevant release or announcement data when required by the current content structure.
7. **Merge rather than replace** existing catalogue data. A one-series export must never overwrite the full catalogue.
8. Run the local validation and JavaScript syntax checks.
9. Commit the reviewed changes to `main`.
10. Confirm that the GitHub Actions deployment succeeds, then verify the live series page and reader.

Always follow the actual exported file paths and the current validation script. Preserve existing IDs, chapter references, published stories and reader data formats.

## Repository data

| File | Responsibility |
|---|---|
| `data/site.json` | Site-level content and configuration |
| `data/novels.json` | Public series catalogue and series metadata |
| `data/chapters.json` | Chapter index |
| `data/characters.json` | Character profiles and relationships |
| `data/worlds.json` | World settings, locations, organizations and timelines |
| `data/releases.json` | Release calendar data |
| `data/announcements.json` | Public announcements |
| `manifest.json` | Installable web app metadata |
| `sw.js` | Service worker and offline application shell |

Use stable, unique IDs and safe repository-relative chapter paths. Character and world records belong to a series through `novelId`. Where supported, character appearances, relationships and world timeline entries may reference IDs from the same series.

Spoiler flags are a reader convenience, not access control. All repository-hosted JSON and chapter files are public and can be inspected directly.

## Run locally

You need:

- Git
- Node.js (for validation)
- Python 3 (for a simple local HTTP server)

Clone the repository:

```sh
git clone https://github.com/shreebalaji767/novelverse.git
cd novelverse
```

Start a local server from the repository root:

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. Use an HTTP server rather than opening `index.html` directly because the application loads JSON and chapter files with `fetch`.

## Validate before committing

Run the repository data and feature checks:

```sh
node tests/validate-data.mjs
```

Check JavaScript syntax:

```sh
for file in js/core/*.js js/pages/*.js; do
  node --check "$file" || exit 1
done
```

The validation script checks catalogue structure, required IDs, duplicate IDs, safe chapter paths, referenced chapter files, character/world references, required pages and selected application features. The GitHub Actions workflow runs these checks before deployment.

## Deployment

The workflow is defined in `.github/workflows/pages.yml`.

- **Automatic:** runs when changes are pushed to `main`.
- **Manual:** can also be started with the workflow-dispatch action in GitHub Actions.
- **Checks:** validates repository data and runs JavaScript syntax checks.
- **Publish:** uploads the static site and deploys it to GitHub Pages.

A successful Git commit does not by itself confirm that the live site has updated. Check the workflow run and deployment result in the repository's **Actions** tab, then verify the live website.

## Repository layout

```text
.
├── .github/
│   └── workflows/
│       └── pages.yml
├── assets/                  # Logos, icons and static assets
├── chapters/                # Published series chapter files
├── css/                     # Shared, responsive and page styles
├── data/                    # Public JSON catalogues
├── js/
│   ├── core/                # Shared site, data, reader and shelf logic
│   └── pages/               # Page-specific behavior
├── tests/                   # Data and feature validation
├── index.html
├── novels.html
├── series.html
├── reader.html
├── characters.html
├── character.html
├── worlds.html
├── world.html
├── my-library.html
├── calendar.html
├── publish.html
├── about.html
├── manifest.json
└── sw.js
```

## Contributing

Before changing the project, read [CONTRIBUTING.md](CONTRIBUTING.md).

- Keep the static HTML/CSS/vanilla-JavaScript architecture.
- Preserve existing novels, chapters, metadata, features and user-data formats.
- Do not invent story content, chapters, characters or world lore.
- Keep the distinction between the public **Novels** catalogue and personal **My Library** shelf.
- Maintain responsive behavior, accessibility and offline support.
- Do not introduce paid services, ads, accounts, databases or backends.
- Run validation and syntax checks before committing.
- Report deployment as complete only after the GitHub Pages workflow succeeds.

---

**NovelVerse — read stories, explore worlds, and keep your library yours.**

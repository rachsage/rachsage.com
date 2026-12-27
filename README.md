# rachsage.com

The website is a few pages, written in markdown. Edit them, commit, push, and GitHub publishes them to <https://rachsage.com>.

```
edit content/index.md  →  commit and push in Xcode  →  GitHub builds the site  →  rachsage.com
```

## Update the site

### 1. Get the latest version

Open this folder in Xcode and choose **Integrate > Pull**. This brings in anything changed from another computer, so do it before you start editing.

### 2. Edit

The whole page is in `content/index.md`.

| To get | Write |
| --- | --- |
| A section, which also appears in the menu | `## Podcasts` |
| A smaller heading | `### 2021` |
| A list item | `- First item` |
| A link | `[text to click](https://example.com)` |
| Bold | `**bold**` |
| A picture | `![what it shows](images/photo.jpg)` |

- Put pictures in `content/images/`. Use lowercase file names without spaces.
- Leave the lines between the two `---` at the top of the file as they are.
- The Projects and About pages are `content/projects.md` and `content/about.md`.
- `content/cay-stories.md` is a separate page at <https://rachsage.com/cay-stories>. It is not in the menu.
- The footer text and the extra menu links, such as Projects, About and Blog, are in `site.json`.

### 3. Commit and push

A commit saves a snapshot of your changes on your Mac. A push sends it to GitHub, which publishes it.

1. Save your files, then choose **Integrate > Commit**.
2. Look over the changes, then click **Stage All**.
3. Write a short message about what changed, such as "Add 2027 articles".
4. Choose **Commit and Push** from the Commit button's menu, then click **Push**. The branch should be `main`.

### 4. Check it

Every push to `main` starts a build. Follow it in the **Actions** tab of the repository on GitHub:

- **Green check:** the site is published. If the page looks the same, reload it after a few minutes.
- **Red cross:** the build failed, and the previous version of the site stays up. Open the failed run to see the error, fix it, then commit and push again.

### Undo a published change

Change the text back, then commit and push again. Older versions of every file are in the repository's history on GitHub.

## Preview on your own computer (optional)

This needs [Node.js](https://nodejs.org) 24, the version GitHub builds with. In Terminal, in this folder:

```sh
npm ci       # once, and again when package-lock.json changes
npm start    # shows the address to open, and reloads as you save
```

Press Control-C to stop. `npm run build` builds the site once, into `_site/`. That folder is generated and is not committed.

## How it works

| Path | What it is |
| --- | --- |
| `content/` | The text and pictures |
| `site.json` | Site title, address, footer and extra menu links |
| `theme/` | The page template and CSS |
| `build.mjs` | Turns `content/` and `theme/` into HTML, using [Eleventy](https://www.11ty.dev) |
| `.github/workflows/publish.yml` | Builds and publishes to GitHub Pages on every push to `main` |

### One-time setup

1. In the repository on GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. On the same page, enter `rachsage.com` as the custom domain and save.
3. At Namecheap, remove any default records for `@`, then add an `ALIAS` record for `@` that points to `<owner>.github.io`, where `<owner>` is the GitHub account that owns the repository.
4. When GitHub offers it, turn on **Enforce HTTPS**. DNS changes and the certificate can each take up to 24 hours.

The repository doesn't need a `CNAME` file, because GitHub ignores it when a workflow publishes the site.

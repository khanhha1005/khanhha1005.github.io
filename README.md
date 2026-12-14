# Cat Khanh Tran — Academic Portfolio

A responsive academic portfolio built with semantic HTML, CSS, vanilla JavaScript, and editable JSON data. It is a static site: no build step, backend, or package installation is required.

## Local preview

Run a local HTTP server from the project directory (opening `index.html` directly will prevent the browser from loading JSON files):

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Customize the content

Edit the JSON files in `data/`:

| File | Content |
| --- | --- |
| `profile.json` | Name, position, affiliation, biography, location, interests, and social links |
| `news.json` | Recent updates |
| `research.json` | Research overview and topics |
| `publications.json` | Publication metadata, author lists, venue, year, DOI, PDF, and BibTeX fields |
| `projects.json` | Project descriptions, images, dates, and repository links |
| `education.json` | Education history |
| `experience.json` | Research and industry experience |
| `awards.json` | Awards and honors |
| `skills.json` | Skills and language details |

Keep the JSON valid (double-quoted strings and no trailing commas). For publications, add verified DOI or PDF URLs to the `doi` and `pdf` fields; their buttons appear automatically. BibTeX is generated from the publication metadata and can be copied from each entry.

Replace `assets/profile-placeholder.svg` with a portrait you have permission to publish, then update `photo` and `photoAlt` in `data/profile.json`. Update the empty Google Scholar and ORCID URLs in the same file when available. Project illustrations are original decorative placeholders; replace them with appropriate project images if desired.

The CV is provided as a print-ready page at `cv.html`. Use its **Print / save as PDF** button and select **Save as PDF** in the browser's print dialog to create a PDF. Replace the page or add a current PDF and update the CV links in `index.html` when a downloadable PDF is available. The site does not claim publication DOI or PDF links that were not supplied.

## Deploy to GitHub Pages

1. Create a **public** GitHub repository named exactly `khanhha1005.github.io` under the `khanhha1005` account.
2. Add the contents of this folder to the repository root and push them to the default branch (usually `main`).
3. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
4. Push to `main` (or manually run the **Deploy portfolio to GitHub Pages** workflow). When the workflow succeeds, visit <https://khanhha1005.github.io/>.

This site uses relative asset and data URLs and works from the repository root on GitHub Pages. The canonical and social preview URLs in `index.html` assume the profile domain above; update them if you deploy elsewhere. It uses system sans-serif fonts and does not depend on third-party font hosting.

## Features

- Mobile navigation, responsive layouts, and accessible landmark/heading structure
- Light/dark theme toggle with saved preference
- Searchable publications with type and year filters and generated BibTeX
- Reduced-motion support and subtle scroll reveals
- Open Graph metadata and Schema.org `Person` structured data

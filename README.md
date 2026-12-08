# TextTools

**Live: https://blackdevil-0001.github.io/texttools/** (GitHub Pages, HTTPS, PWA installable)

Free, private text tools that run entirely in the browser. No backend, no accounts, no uploads.

## How this is deployed

- **GitHub Pages** (repo `blackdevil-0001/texttools`, branch `main`, folder `/ (root)`) —
  the only host. This is the canonical URL used in `sitemap.xml` and `robots.txt`.
  Update by uploading changed files at
  `https://github.com/blackdevil-0001/texttools/upload/main`.
- The flat build lives in `C:\Users\anike\texttools-github` (every file in one level, so
  `assets/style.css` becomes `style.css`), and `C:\Users\anike\texttools-live.zip` is
  that folder zipped. Rebuild it with the flatten script after editing the source.
- The structured source of truth stays in `C:\Users\anike\texttools` (with `assets/`
  and `icons/` folders). GitHub Pages also works from the structured layout, so a
  plain folder upload of the source works for GitHub if you prefer.
- `googled72eec6dc3ab535a.html` is the Google Search Console ownership-verification
  file. **Do not delete it**, or the property loses verification.

## Pages

| File | Tool |
|---|---|
| `index.html` | Home + tool grid |
| `editor.html` | Text editor: auto-save, multi-notes, dark mode, 3 UI languages, Hindi typing, speech-to-text, image-to-text, share links, QR codes |
| `word-counter.html` | Words, characters, sentences, paragraphs, reading time |
| `case-converter.html` | UPPER, lower, Title, Sentence, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, aLtErNaTiNg |
| `text-cleanup.html` | Remove duplicate lines, trim, drop empty lines, sort, reverse, number lines |
| `text-compare.html` | Line-by-line diff |
| `hindi-typing.html` | English → हिंदी / मराठी / ગુજરાતી typing |
| `image-to-text.html` | OCR (English, Hindi) in the browser |
| `about.html`, `privacy.html`, `contact.html` | Required policy/info pages |

Supporting files: `assets/` (CSS, shared JS, transliteration engine, QR library), `manifest.webmanifest`, `sw.js`, `icons/`, `robots.txt`, `sitemap.xml`.

## Run locally

**Option 1 — double-click** `index.html`. Everything works except installing the app / offline cache.

**Option 2 — local server** (needed to test PWA and offline mode):

```bash
python -m http.server 8000
# or: npx serve
```

Then open `http://localhost:8000`.

## Deploy (free hosting)

The site is plain static files, so any static host works. Service workers require **HTTPS** (or localhost).

### GitHub Pages (current setup)
1. Create a repository, upload the contents of this folder (not the folder itself) to the root of `main`
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`
3. Site appears at `https://<user>.github.io/<repo>/`

### Cloudflare Pages
1. Dash → Workers & Pages → Create → Pages → Upload assets
2. Drag the folder, deploy

## Before going live — checklist

1. **Contact email** — done (`blackdevil1564@gmail.com` in `contact.html`)
2. **Domain** - done for now (`https://blackdevil-0001.github.io/texttools`). If you add a custom domain later, run `.\set-domain.ps1 -Domain yourdomain.com`
3. **AdSense** — replace each `<div class="ad-slot">…</div>` block with your real ad code. Ads need an approved account; tool pages should also keep the policy pages linked.
4. **Search Console** — done (property `https://blackdevil-0001.github.io/texttools/` verified via HTML file; `sitemap.xml` submitted)
5. **Privacy** — if you add analytics or ads, update `privacy.html` (a consent banner may be required)
6. **Service worker** — after deploying an update, bump `CACHE` in `sw.js` (`texttools-v6` → `texttools-v7`) so browsers fetch new assets

## Notes and limitations

- **Local only:** editor notes live in `localStorage`. Clearing browser data deletes them; download important notes.
- **Share links** carry the note inside the URL fragment (`#t=…`). Treat them as public. Very long notes exceed URL limits — use download instead.
- **Speech-to-text** needs Chrome/Edge and microphone permission. Audio may be processed by the browser vendor's service.
- **OCR** downloads the Tesseract.js engine and language data from jsDelivr on first use (needs internet; the image itself is processed locally).
- **Character counts** use grapheme clusters, so Devanagari conjuncts count correctly.
- **Hindi typing** is rule-based plus a small dictionary for common words; unusual spellings may need manual fixes.

## Adding a UI language

1. In `editor.html`, add a block to the `I18N` object (copy the `en` block and translate the values).
2. Add an `<option value="xx">Name</option>` to `#lang-select`.
3. The language is saved per visitor and applied on load.

## Adding a typing script

`assets/translit.js` keeps one table per script (`DEVANAGARI`, `GUJARATI`). Add another table (consonants, vowels, matras, signs, dictionary) and register it in `SCRIPTS`; then add an option to `#typing-lang` on `hindi-typing.html`.

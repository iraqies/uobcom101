# UOBCOM 101

Student-built site for University of Baghdad College of Medicine, Year 1 (101), Term 1, 2026–27.

Fully static: just open `index.html`, or host the folder on GitHub Pages / Netlify / Cloudflare Pages.

- **Home**: intro video and FAQ
- **Schedule**: group A/B/C and subgroup filtering, week view, full term list (data is embedded in `index.html`)

Fonts load from Google Fonts when online. Your group choice is kept in your browser only.
- **Halls**: hall guide with floor plans and search (Arabic)
- **Lectures**: slide viewer (arrows, swipe, thumbnails, full screen) with an optional YouTube video that follows the slides

## Adding a lecture
```
python3 tools/add-lecture.py my-lecture.pdf --id anatomy-1 --subject "Anatomy" \
  --title "Introduction" --video "https://youtu.be/XXXXXXXXXXX" --sync "1:0,6:312:Bones"
```
Needs Pillow and poppler (`pdftoppm`). Each PDF page becomes one slide (`lectures/<id>/`), and the list lives in `lectures/index.js`. Commit and push to publish. `--video` and `--sync` (slide:seconds[:label]) are optional.


## Adding lectures from PDFs (recommended)

1. Put the PDF in `pdfs/<subject folder>/`, e.g. `pdfs/HSF - Anatomy/Lecture 2 - Joints.pdf`
   (folder name = subject heading, file name = title).
2. Commit and push. The site finds new PDFs on its own (via the GitHub API); running
   `python3 tools/scan-pdfs.py` also writes them into `lectures/index.js` so page counts show in the list
   and they work even if the API is rate limited.
3. The browser renders the PDF pages as slides with PDF.js (bundled in `vendor/pdfjs/`) and saves the PDF
   and rendered slides in IndexedDB, so later visits and reloads are instant and work offline.
   The viewer also remembers the last slide. PDF lectures need http(s); open them from GitHub Pages
   or a local server (`python3 -m http.server`), not from a `file://` double click.

Attach a YouTube video: `python3 tools/scan-pdfs.py --video "pdfs/HSF - Anatomy/Lecture 1.pdf=https://youtu.be/ID"`
(slide-to-time sync points go in `lectures/index.js` as `"sync": [[1,0],[6,312,"Bones"]]`).


## 3D Study tab

`#study` shows lecture notes (rebuilt from the lecture PDFs) where every underlined word highlights a structure
on an interactive 3D body (three.js, vendored in `vendor/three/`, no CDN).

* `study/content.js` — the lecture text. `[[term-id|shown text]]` makes a clickable word.
* `study/terms.js` — what each term-id lights up: real meshes (`parts`), landmark pins (`pins`),
  schematic shapes (`sketch`) and faded-in context bones (`ctx`).
* `atlas/atlas.bin` + `atlas/atlas.json` — the model data. Rebuild with
  `python3 tools/build-atlas.py <path to BodyParts3D/assets/BodyParts3D_data>`
  (needs numpy; BodyParts3D is CC BY-SA 2.1 JP, see `atlas/LICENSE.txt`).
* BodyParts3D has no breast, axillary vessels, nerves, lymph nodes or fasciae, so those are drawn as clearly labelled
  schematic shapes in `tools/_sketch.py` (positioned from the real bones/muscles; approximate).
* Needs WebGL and http(s) (GitHub Pages or `python3 -m http.server`), not a `file://` double click.

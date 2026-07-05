# BLACK DOSSIER — Secure Investigation Database

A single-page, no-framework (HTML5 + CSS3 + vanilla JS) investigation website.
Customers scan a QR code printed on their physical case, land here, enter
their Case ID, and unlock a full evidence dashboard for that specific case.

## Running it

No server, no build step, no dependencies. Just open `index.html` in any
modern browser (double-click it, or drag it into a browser window).

Try the two demo cases already loaded:

- `BD-001` — The Hawthorne Estate Murder → killer: **Margaret Hawthorne**
- `BD-002` — Silverline Tower Incident → killer: **Victor Lindqvist**

(The killer-name check is case-insensitive and ignores titles like "Mrs."
or "Detective", so "margaret hawthorne" also works.)

## Project structure

```
black-dossier/
├── index.html              ← the single page (gate, dashboard, certificate)
├── css/
│   └── style.css           ← all styling
├── js/
│   ├── cases-data.js       ← THE CASE DATABASE — edit this to add cases
│   └── main.js             ← all site logic (validation, players, PDF)
├── assets/
│   └── logo.png
└── Cases/
    ├── BD-001/
    │   ├── photos/
    │   ├── maps/
    │   ├── cctv/
    │   ├── phone_calls/
    │   └── audio/
    └── BD-002/
        └── ... same five folders
```

## Adding a new case (e.g. BD-003)

1. Duplicate the folder structure:

   ```
   Cases/BD-003/photos/
   Cases/BD-003/maps/
   Cases/BD-003/cctv/
   Cases/BD-003/phone_calls/
   Cases/BD-003/audio/
   ```

2. Drop your media files into the matching folders (jpg/png for photos
   and maps, mp4 for CCTV, mp3/wav for calls and audio).

3. Open `js/cases-data.js` and add a new entry to `CASE_DATABASE`,
   copying the shape of `BD-001` or `BD-002`:

   ```js
   "BD-003": {
     caseId: "BD-003",
     caseName: "Your Case Title",
     briefing: "One paragraph the detective reads before starting.",
     killer: "Correct Suspect Name",
     difficulty: "Easy | Medium | Hard",
     location: "Where it happened",
     dateOpened: "YYYY-MM-DD",
     photos: [ { file: "Cases/BD-003/photos/photo_01.jpg", caption: "…" } ],
     maps: [ { file: "Cases/BD-003/maps/map.jpg", caption: "…" } ],
     cctv: [ { file: "Cases/BD-003/cctv/clip.mp4", poster: "Cases/BD-003/cctv/clip.jpg", caption: "…" } ],
     phoneCalls: [ { file: "Cases/BD-003/phone_calls/call.wav", caption: "…", duration: "0:08" } ],
     audio: [ { file: "Cases/BD-003/audio/recording.wav", caption: "…", duration: "0:05" } ]
   }
   ```

4. Save. No other file needs to change — the login gate, dashboard,
   galleries, players, validation and certificate all read this object
   automatically. There is no limit on how many cases you add.

**Why a JS object instead of a `.json` file?** Opening a page directly
from disk (`file://…`) blocks `fetch()` calls to local `.json` files in
most browsers (a CORS restriction). Keeping the data as a plain JS
object sidesteps that entirely, so the whole site works by double-click,
with no local server required. If you later host this on a real web
server, you can migrate this file's content into a real `cases.json`
and swap the `<script>` tag for a `fetch()` call with no other changes.

## The six dashboard sections

📷 Crime Scene Photos · 🗺 Maps · 🎥 CCTV Footage · 📞 Phone Call
Recordings · 🎙 Audio Recordings · 📝 Submit Investigation — exactly the
six required, nothing else.

## Validation flow

- Wrong answer → full-screen **ACCESS DENIED**, unlimited retries.
- Correct answer → full-screen **ACCESS GRANTED**, then an automatic
  transition into a printable **Official Detective Certificate**.
- "Download Certificate (PDF)" uses the browser's native print dialog
  (choose "Save as PDF" as the destination) rather than a third-party
  PDF library, so the project stays 100% dependency-free.

## Placeholder media

The photos, maps, CCTV clips and audio files bundled in `Cases/BD-001`
and `Cases/BD-002` are generated placeholders so the demo works out of
the box. Replace them with your real evidence files — just keep the
same filenames or update the paths in `cases-data.js` to match.

## Customizing the look

All design tokens (colors, fonts, spacing) live at the top of
`css/style.css` inside the `:root { … }` block. Change a value there
and it updates everywhere it's used.

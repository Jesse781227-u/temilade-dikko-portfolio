# Temilade Dikko — editor, Ibadan

A one-page portfolio built around a single fact: the film. Her name, her portrait, one cut,
its actual numbers, and her phone number. No email address, no contact form, no testimonials,
no invented clients, no "apps" section.

**Stack:** Vite 7 + TypeScript 5.9 (strict). No framework, no runtime dependencies.
Production JS ~3 KB.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # typecheck + bundle to dist/
npm run preview    # serve the build on http://localhost:4173
npm run typecheck
```

**pnpm:** if it complains about build scripts, run `pnpm approve-builds` and pick `esbuild`.

---

## The page

| section | what it does |
| --- | --- |
| Hero | Name in Instrument Serif, italic second line; portrait offset behind it; role as a single mono word; vertical coordinate rail. |
| Filmstrip | Six stills from the film, staggered, drifting sideways on scroll. Click one to play from that frame. |
| Sequence | The film at 9:16, a short lede, and a cut sheet of measured numbers, then the software marks under "Cut in". |
| Statement | Her voice (draft): two short paragraphs and a signature. |
| Call | Phone in display serif, WhatsApp and Call buttons, Ibadan. |

**Measured, not typed in:** 01:12 · 720 × 1280 · 32 fps · 27 cuts · 2.7 s average shot ·
stereo 44.1 kHz, mean −14.9 dB, peaks at 0.0 dB. Cuts were detected with ffmpeg scene
threshold 0.3; the lede's "green" comes from the median hue of the extracted frames (82–169°).

---

## Content

| | |
| --- | --- |
| Name | Temilade Dikko |
| Role | Editor |
| Location | Ibadan, Oyo State (7.3775° N, 3.9470° E) |
| Phone | +234 701 082 8152 — `tel:` and `wa.me/2347010828152` |
| Film | 01:12, vertical, 32 fps |
| Software | Premiere Pro · DaVinci Resolve · CapCut Pro |

No client list, no pricing, no testimonials on the page, by request.

**The statement copy is a draft written in her voice** — it is the only part of the page that is
not verifiable fact, so replace it with her own words. Same for the lede's phrasing; the numbers
underneath are real.

---

## Structure

```
index.html            markup + copy
src/
  main.ts             boot order
  boot.ts             inline-failsafe handshake
  lib/dom.ts          typed qs/qsa, clamp, pad, motion queries
  modules/
    header.ts         sticky header state
    reveals.ts        scroll reveals + fast-scroll sweep
    media.ts          film play/pause, frame seeking, strip drift
  styles/style.css    tokens, layout, serif/mono rhythm, responsive
public/assets/
  img/temilade.jpg    portrait, 1400 × 1750, EXIF-corrected
  img/poster.jpg      film poster
  img/frames/         six stills (00:04 → 01:02)
  img/grain.jpg       warm grain tile (regenerated)
  video/temilade.mp4  720p H.264, faststart, range-friendly
  logos/              premiere.svg, davinciresolve.svg, capcut.png
tools/
  serve.cjs           static server with Range support
  check-final.cjs     headless pass: type, layout, logos, film, strip
  portrait.py         portrait prep
  logofix.py          recolours the Resolve mark, builds the grain tile
```

---

## Media & marks

Source was a 66 MB HEVC `.MOV` (720 × 1280, 32.77 fps); transcoded so Chrome/Edge can play it:

```bash
ffmpeg -i IMG_1106556.MOV -vf scale=720:-2 \
  -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p \
  -movflags +faststart -c:a aac -b:a 96k public/assets/video/temilade.mp4
```

Frames, poster and cut detection:

```bash
ffmpeg -ss 38 -i IMG_1106556.MOV -frames:v 1 -vf scale=720:-2 -q:v 3 out.jpg
ffmpeg -i IMG_1106556.MOV -vf "select='gt(scene,0.3)',showinfo" -f null -
```

Logos are used only to identify her tools: Premiere mark from Devicon, Resolve mark from
Simple Icons (recoloured to the page's dark brown), CapCut favicon from its site. They sit in
cream chips at 22 px and are marked decorative (`alt=""`), with the names written beside them.
Trademarks belong to their owners.

---

## Palette

| token | value |
| --- | --- |
| `--bg` | `#0d0906` |
| `--bg-warm` | `#140e09` |
| `--cream` | `#f3e7d3` |
| `--sand` | `#d8b189` |
| `--clay` | `#a8623a` |
| `--bark` | `#6b4426` |
| `--dim` / `--mute` | `#c2ad92` / `#8a7560` |

Serif: Instrument Serif (roman + italic). Sans: Archivo (labels, body). Mono: IBM Plex Mono
(timecodes, numbers, captions).

---

## Verified

- `tsc --noEmit` clean, `vite build` clean.
- Headless Edge at 1440 / 1024 / 900 / 680 / 390: no horizontal overflow, no console errors,
  no failed requests, no broken images, zero `mailto:` links and zero forms.
- Film: plays from the poster button, duration 71.5 s, tapping the 0:38 still seeks to 38.7 s
  (Range requests confirmed).
- Portrait renders 400 × 519 at desktop (4:5, uncropped); the strip frames measure 187 × 360.
- Instrument Serif, Archivo and Plex Mono all resolve; the three tool marks load.

---

## Notes

- Only one edited film exists on this machine; nothing else was fabricated to fill space.
  Add more by dropping an MP4 in `public/assets/video/`, extracting stills, and duplicating the
  `<figure class="film">` block.
- The portrait is unretouched apart from EXIF correction and a light warm grade.

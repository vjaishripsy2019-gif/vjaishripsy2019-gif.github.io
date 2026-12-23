# Jaishri Vasu — Soulful Mind Nest

A premium, hand-built portfolio website for **Jaishri Vasu** — Psychologist, School Counsellor and Somatic & Expressive Arts-Informed Therapist, with a practice in Dance Movement Therapy (Chennai, India · online & in-person).

The site is a **pure static website** (HTML, CSS and vanilla JavaScript) with no build step, no framework and no external runtime dependencies. Fonts, images and videos are self-hosted, so it can be hosted for free on GitHub Pages, Netlify, Cloudflare Pages or any static host.

---

## Live site

Hosted with **GitHub Pages** via GitHub Actions:

- Repository: `https://github.com/vjaishripsy2019-gif/vjaishripsy2019-gif.github.io`
- Website: **https://vjaishripsy2019-gif.github.io/**

Every push to `main` redeploys the site automatically. GitHub Pages is set to **Deploy from a branch → `main` → `/ (root)`**; the `.nojekyll` file makes GitHub serve every file exactly as it is, with no Jekyll processing. Because the repository is named `<username>.github.io`, the site is served at the root address above (no sub-path).

---

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | The full one-page website (semantic sections, SVG icon sprite, JSON-LD, meta/OG tags) |
| `styles.css` | Complete design system: tokens, editorial layout, motion, responsive breakpoints, reduced-motion support |
| `script.js` | All interactions — nav, reveal on scroll, accessible tabs, filters, feedback wall, video/image modals, breathing orb, contact form, custom cursor, magnetic buttons |
| `assets/fonts/` | Self-hosted **Instrument Serif** (regular + italic) and **Manrope** variable font |
| `assets/images/` | Optimised WebP/JPEG photographs, posters, handwritten feedback notes, portrait, OG image |
| `assets/video/` | Web-optimised MP4 films: *Soulful Mind Nest* (0:45), the English participant reflection, the Tamil-language women's-circle reflection, studio loop |
| `assets/favicon.png`, `assets/images/logo-mark.webp` | Brand favicon and circular Soulful Mind Nest logo mark used in the header, seal, footer and cards |
| `profile.pdf` | Three-page A4 profile / CV — profile & contact, approach & experience, DMT community work & feedback (~1.6 MB) |
| `profile.html` | Print source for the PDF (open in Chrome → Print → Save as PDF, A4, margins off, background graphics on) |
| `assets/print/` | Optimised JPEGs and paper-grain tile used only by `profile.html` |
| `.nojekyll` | Tells GitHub Pages to serve all files as-is (no Jekyll build) |

### Website sections

1. **Hero** — "Therapy — *a little gift to yourself,* a gentle space to pause, feel, heal, and *rediscover the person within.*" with arched portrait, rotating seal, handwritten note and areas of focus.
2. **In good company** — infinite marquee of partner spaces and communities.
3. **About** — narrative + bento of education and credentials.
4. **The approach** — interactive four-thread panel (CBT & TA, somatic awareness & DMT, expressive arts, client-centred space) followed by the big highlighted promise "Every session is shaped around *the person in front of me* — not a template." and a "From sessions" gallery of session photos plus a short video clip.
5. **Services** — individual counselling, DMT, school counselling & SEL, workshops & community wellbeing. Each *Enquire* link preselects the topic in the contact form.
6. **Movement & community** — featured film *Soulful Mind Nest*, filterable grid of five DMT engagements, and an "Inside the circle" process strip with a studio loop video.
7. **Voices** — the English video reflection, the Tamil-language reflection from a women's DMT circle, a "beyond words" card and the handwritten feedback wall with drag/arrow navigation and a link to the original notes.
8. **A pause** — the interactive "take one breath with me" orb: inhale 4s · hold 2s · exhale 6s × 3 cycles, cancelable at any time.
9. **Say hello** — email, call and WhatsApp contact cards (+91 90427 66372), a mailto-based enquiry form (no backend, nothing stored), crisis note.
10. **Footer** — brand, motto *Move. Feel. Understand.*, site links, consent note.

### Accessibility & motion

- Skip link, semantic landmarks, visible focus rings, ARIA tabs/panels, modal focus handling, `Escape` to close.
- Full keyboard support on tabs, filters, feedback wall and breathing exercise.
- `prefers-reduced-motion` respected (animations disabled, reveals shown instantly, cursor/magnetic effects off).
- Videos never autoplay with sound; the studio loop is muted and only plays while in view.

---

## Local preview

No build step required. From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

> Use a local server rather than double-clicking `index.html` — browsers restrict video/font loading from `file://`.

---

## Editing content

- **Text:** edit `index.html` directly. Each section is clearly commented (`<!-- ABOUT -->`, `<!-- WORK / DMT -->`, …).
- **Colours & type:** all design tokens live at the top of `styles.css` under `:root` (`--ink`, `--forest`, `--clay`, `--ivory`, `--font-display`, …).
- **Photos:** replace files in `assets/images/` keeping the same names (WebP recommended, 1200–1600px on the long edge). Session cards are 4:5 portrait crops.
- **Videos:** replace files in `assets/video/` keeping the same names (MP4, H.264 + AAC, `+faststart`, 720×1280 portrait recommended). Update durations in the HTML labels and `data-meta` attributes if lengths change.
- **Contact form:** the form composes a `mailto:` message to `vjaishripsy2019@gmail.com`; there is no backend. If you later want direct form delivery, connect a service such as Formspree and change the submit handler in `script.js`.
- **Email/phone/WhatsApp:** search `index.html` for `vjaishripsy2019@gmail.com`, `+919042766372` and `wa.me/919042766372` (also in the JSON-LD block at the top). Update the same details in `profile.html`, then rebuild `profile.pdf`.

---

## Regenerating the PDF profile

`profile.html` is a print-ready, three-page A4 document using the same fonts, colours and photographs as the website. The quickest way to rebuild `profile.pdf` on macOS:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --no-pdf-header-footer --allow-file-access-from-files --virtual-time-budget=4000 \
  --print-to-pdf="$PWD/profile.pdf" "file://$PWD/profile.html"
```

Or open `profile.html` in Chrome, choose **Print → Save as PDF**, set paper to **A4**, margins **None**, and tick **Background graphics**. Pages are fixed at 210 × 297 mm, so content will not reflow. The print-specific images in `assets/print/` keep the PDF small; if you swap a photo on the site, update the matching JPEG there too.

The PDF is published alongside the site at **https://vjaishripsy2019-gif.github.io/profile.pdf** and can be shared directly with schools, clinics and event partners.

---

## Deploying with GitHub Pages

### How this site is deployed (already configured)

1. The site lives in the public repository `vjaishripsy2019-gif.github.io`, branch `main`.
2. GitHub Pages is set to **Deploy from a branch → `main` → `/ (root)`**.
3. Every push to `main` republishes the site within a minute at `https://vjaishripsy2019-gif.github.io/`.

To use a different account or repository name: create a new public repo, push this folder to its `main` branch, then open **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**. Update the `canonical`, `og:url`, `og:image` and JSON-LD URLs near the top of `index.html` to match the new address.

### Optional — GitHub Actions deploy

If you prefer Actions (for example to run link checks before deploying), run `gh auth refresh -h github.com -s workflow`, add a Pages workflow that uploads the repository root with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages`, and switch **Settings → Pages → Source** to **GitHub Actions**.

### Custom domain (optional)

Add a file named `CNAME` containing your domain (e.g. `www.jaishrivasu.com`) and point a `CNAME` DNS record to `<username>.github.io`. Then enable **Enforce HTTPS** in the Pages settings and update the `<link rel="canonical">` / `og:url` tags.

---

## Content & consent notes

- Photographs and reflections are shared with consent. Participants' names are withheld throughout the site and profile.
- The English reflection is quoted with light punctuation edits from the participant's own words. The Tamil-language reflection from the women's DMT circle is presented as such, without translated quotes or invented subtitles. The earlier Chennai Runners Tamil clip is no longer linked from the site (the source file remains in `assets/video/` if needed later).
- Handwritten notes are reproduced as written with light punctuation edits; scans of the original sheets are viewable in the feedback wall.
- The website is for information and enquiry only and does not replace therapy or emergency care. It is not monitored for emergencies.

---

## Credits

- Design, build, copy editing and asset preparation: custom static site, 2026.
- Photography, films and handwritten notes: Jaishri Vasu's practice archives, used with consent.
- Typefaces: [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) and [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License).

# Manikanta · 3D portfolio

A scroll journey: Landing → Intro → Education → Books → Hobbies → Outro.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```
Node 18.18+ (20 or 22 recommended). The first build downloads the Space Grotesk font.

## Your portrait
The intro shows a still photo, `public/me/portrait.webp` (background removed). To use the original background instead, point `src` in `scenes/Intro/index.tsx` to `/me/original.jpg` and change `object-contain` to `object-cover`.
These files are public once the site or repository is published.

## BCA Life section
Text, dates, languages, tools and the repo list are in `bcaSection` in `lib/content.ts`.
Repo descriptions and stars come from GitHub (fetched on the server, cached for 1 hour). To add a project, add its exact repo name to `github.curated`.
If GitHub cannot be reached, cards show only the repo name and link.

## Hobby photos
Put JPGs in `public/hobbies/` with exactly these names:

`handball.jpg` (required), `volleyball.jpg`, `kabaddi.jpg`, `cricket.jpg`, `chess.jpg`, `sudoku.jpg`, `games.jpg`

- Around 1200 px on the long side, under 250 KB each. Handball and games are wide cards.
- Keep faces and the ball above the bottom third, where the text sits.
- A missing photo shows a gradient placeholder.
- Update each `alt` in `lib/content.ts` to describe your actual photo.
- Use your own photos, or ones whose licence allows it.

## Edit content
`lib/content.ts` holds email, socials, intro lines, marks, books and hobbies.
Add your X URL there; it stays hidden while empty.

## Colours
`lib/theme.ts` drives Tailwind and the 3D materials (`arena` = accent and ball panels,
`ice` = glass and thread, `gold`/`silver`/`emerald` = slabs).
A few CSS gradients in `app/globals.css` and `scenes/Education/index.tsx` use literal hex values.

## Tuning
| What | Where |
| --- | --- |
| Pointer halo follow speed | `components/PointerHalo.tsx` (`FOLLOW`) |
| Halo colours, size, ripple | `styles/pointer.css` |
| Magnetic button reach | `components/ui/Magnetic.tsx` |
| Word, letter size, tilt | `scenes/Landing/LandingScene.tsx` |
| Glass shader | `shaders/glass.glsl` |
| Smooth scroll feel | `lib/lenis.ts` |
| Pin length | `hooks/useScrollProgress.ts` (`+=150%`) |
| Bloom, grain, vignette | `components/world/Effects.tsx` |

## Folder structure
```
app/            layout, page, global CSS
components/     PointerHalo, SmoothScroll/, world/ (canvas, dust, fog, thread, effects), ui/
scenes/         Landing/ Intro/ Education/ Books/ Hobbies/ Outro/
styles/         pointer.css
shaders/        glass.glsl, thread.glsl, dust.glsl, fog.glsl
hooks/          useMouse, useScrollProgress, useRaycast, useAnchor, useCapabilities
lib/            content, theme, lenis, handball, math, frame, shader
store/          useUI (Zustand)
public/hobbies/ your photos
```

## How it behaves
- One world canvas behind the HTML. 3D objects follow DOM elements.
- The system cursor stays visible, with a soft DOM halo trailing it.
- Reduced motion or no WebGL 2: no 3D, native scroll, halo without smoothing, static backdrop, simple fades.
- Touch: no halo. Below 900 px: no pinning, cheaper glass, no post-processing.

## Deploy
Push to GitHub and import the repo at vercel.com; no configuration needed.
Next 14 was used because the brief asked for it. Consider upgrading to a currently supported release before relying on it long term (that also means React 19 and React Three Fiber 9).

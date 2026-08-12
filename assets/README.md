# Assets — where to put your files

Drop your own media into these folders. Everything below is referenced by
`index.html` / `style.css` / `script.js` using **relative paths**, so it works
on GitHub Pages and Vercel without changes.

## assets/music/
The site expects four tracks. Rename yours to match, or edit the `src`
attributes in `index.html`.

| File name     | Role      | Used on   | Notes                          |
|---------------|-----------|-----------|--------------------------------|
| `music1.mp3`  | Music #1  | Card 3    | Playful "BUT WAIT"             |
| `music2.mp3`  | Music #2  | Cards 4-8 | Starts at ~13.5s (set in code) |
| `music3.mp3`  | Music #3  | Card 11   | Punchline "imISSUE"            |
| `music4.mp3`  | Music #4  | Card 15   | Final signature                |

Original YouTube references (download them yourself, do not hotlink):
- Music #1: https://youtu.be/6yrdS4tIP9U
- Music #2: https://youtu.be/hs9yejwtr74  (start ~13.5s)
- Music #3: https://youtu.be/OXXoI2MF-Gs
- Music #4: https://youtu.be/ZuJ-mqi55Z8

If your files use different names/formats (.m4a, .ogg, etc.), just update the
`<audio src="...">` lines in `index.html`.

## assets/images/
Optional. Card 8 ("me right now") can show an image / GIF / video.
1. Put your file here, e.g. `me-right-now.gif`.
2. In `script.js`, find the Card 8 entry and replace the
   `<!-- MEDIA PLACEHOLDER ... -->` comment with real markup, e.g.
   `<img class="card-media" src="assets/images/me-right-now.gif" alt="me right now" />`.

## assets/fonts/
Optional. For a real handwritten signature on Card 15:
1. Put your font file here, e.g. `signature.woff2`.
2. In `style.css`, uncomment the `@font-face { font-family: "SignatureFont"; ... }`
   block and set the correct filename. The signature already prefers
   `SignatureFont`, then falls back to Dancing Script / system cursive.

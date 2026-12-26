# Portfolio

The portfolio website of Pranav Mirkad, product designer. A static site with no build step.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Every page: home, work, about and the case studies |
| `css/style.css` | Styles |
| `js/site.js` | Navigation, interactions and the password screen |
| `js/matter.min.js` | Matter.js, the physics behind the footer letters |
| `img/` | Images and recordings |
| `share.jpg` | Preview image shown when the link is shared |
| `screens.json` | Encrypted screens for the EDMO case study |

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly does not work for the locked case study.

## Host it

Point any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages) at the root of this repository. There is no build command. The locked case study needs HTTPS, which all of these provide.

## The locked case study

The EDMO story and its screens are encrypted. Never commit the password or the original screens. `index.html` and `screens.json` are encrypted together, so always replace both at once.

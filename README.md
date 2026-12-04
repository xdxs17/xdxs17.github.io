## Personal Homepage of Yang Yu (於阳)

[https://xdxs17.github.io/](https://xdxs17.github.io/)

A single-page academic homepage (Bootstrap + marked.js, no build step), redesigned with a
dark/light theme, hero banner, news & publication cards.

### How to edit

| What | Where |
| --- | --- |
| Site title, hero text, contact links (email / GitHub / Scholar / ORCID) | `contents/config.yml` |
| Biography / Education / Research Interests | `contents/home.md` |
| News items (`- **YYYY** · text`) | `contents/news.md` |
| Publications (markdown lists, groups via `#### Heading`) | `contents/publications.md` |
| Awards (`- ... , YYYY.`) | `contents/awards.md` |
| Layout & styles | `index.html`, `static/css/main.css` |
| Rendering & interactions (badges, theme toggle) | `static/js/scripts.js` |

Notes:

- Venue badges (JSAC / TMC / IoTJ / …) and CCF / 中科院 / IF pills are generated automatically
  from the text in `publications.md` — just write `*IEEE JSAC*`、`(TMC)`、`**CCF-A...**` as usual.
- Empty `scholar:` / `orcid:` values in `config.yml` simply hide those buttons.

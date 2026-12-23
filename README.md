# Esperion web portfolio

The live site is built from the files in this repo. No build step.

- `index.html`, `css/site.css`, `js/site.js`: the portfolio page
- `js/sites.js`: the list of websites, their order and text, and the email that mockup requests go to
- `work/<name>/index.html`: each brand website, one file each
- `img/people/`: the cut-out person for each brand. `video/`: the short film for each brand

## Add or update a website

1. `python3 tools/add-site.py <name> path/to/page.html`
2. For a new one, add `img/people/<name>.webp`, `video/<name>.mp4` and `video/<name>.jpg`, then a line in `js/sites.js`

`tools/film-site.js` and `tools/cut-people.py` are the scripts that made the films and cut-outs. Their paths point at the machine they were made on.

The brand websites are unofficial design concepts. Brand names, logos and product photos belong to their owners.

## After a change
Browsers keep old copies for ten minutes. To make a change show at once, raise the `?v=` number in `index.html` (styles and scripts) and in `load()` in `js/site.js` (the brand sites).

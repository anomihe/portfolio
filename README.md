# Kenneth Anomihe — portfolio

Personal site of Anomihe Nmesoma Kenneth (Kenneth Anomihe), Flutter mobile developer and software engineer. Live at https://anomihe.vercel.app/

Plain static HTML, generated from one data file so every page is readable without JavaScript.

- `_src/data.mjs`: all content (projects, experience, skills). Edit this.
- `_src/build.mjs`: writes `index.html`, `about/`, `projects/`, the case studies, `404.html`, `sitemap.xml` and `robots.txt`.
- `assets/`: shared CSS and JS. `images/`: optimised images.

Rebuild after any change, then commit and push (Vercel deploys on push):

```
node _src/build.mjs
```

To add a LinkedIn profile, set `linkedin` in `_src/data.mjs` and rebuild.

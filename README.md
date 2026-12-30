# Paloma Lending website

This private repository holds the Paloma Lending public website (https://palomalending.com), published by Render as a static site.

- `site/` is what Render publishes (Publish Directory: `site`). `site/index.html` is the home page.
- `source/` holds the build source: `source/src/build.js`, `source/src/specials.json`, and the `source/assets/` the build uses. It is not published.

## Making an edit

1. Edit `source/src/build.js`.
2. From inside `source/`, run `node src/build.js`. It writes the pages into `source/`.
3. Copy the public output into `site/`:
   ```
   cd source && node src/build.js
   cd ..
   cp -a source/*.html source/robots.txt source/sitemap.xml source/llms.txt source/llms-full.txt source/favicon.ico site/
   rm -rf site/assets && mkdir site/assets && cp -a source/assets/css source/assets/fonts source/assets/img source/assets/js source/assets/media site/assets/
   ```
4. Commit and push to `main`. Render redeploys automatically.

# App frame and sign-in: mock-up

One frame and one sign-in for the LeanWise apps (chat, time, inspect, vision, quality), as a clickable page with sample data.
Nothing here is shipped: `mockups/` is in neither the package nor the registry.

```bash
node mockups/app-frame/build.mjs                     # writes dist/ (not committed)
python3 -m http.server -d mockups/app-frame/dist     # then open /
```

- `src/data.js`: the five apps (name, main action, pages, sample rows), the companies and the list of screens
- `src/frame.jsx`: the phone header and menu, the sidebar, the company switcher, the user menu, the bottom tabs
- `src/site.jsx`: a proposal for the first two screens of the website
- `src/auth.jsx`: sign-in, code, password variant, sign-up, invitation, company choice, errors
- `src/main.jsx`: the page with the switches; it shows `app.html` in a 390 px and a 1280 px frame

The blocks come from `registry/blocks` and the stock components from `preview/src/ui`, both unchanged. `LW_ROOT=<checkout>` builds it from another checkout of this repo.
The headline face on trial is Archivo (SIL Open Font License, `fonts/`).

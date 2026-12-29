# Krish, portfolio

React, TypeScript, Tailwind CSS, Motion and Three.js, built with Vite.

## Run it

```
npm install
npm run dev
```

`npm run build` puts the finished website in `dist`.

## Change what it says

Every word is in `src/content.ts`.

- **Gaps:** search for `todo`. Replace the whole `{ todo: '...' }` with your link, photo path or text. Unfilled gaps are hidden; set `SHOW_TODOS` to `true` to see them on the page.
- **Photos:** put them in `public/img` and write the path as `./img/name.webp`.
- **Skills and projects:** delete a line or block to remove one, copy it to add one.
- **Resume:** run `npm run resume` after changing the content. It rebuilds `public/Krish-Resume.pdf`.

## Contact form

Without any setup, the form opens the visitor's own email app with the message filled in.
To receive messages directly, make a free form at formspree.io, copy `.env.example` to `.env` and put the form's address in it.
For another service, also add its address to `connect-src` in `index.html`.

## Putting changes online

Every push to `main` builds the site and puts it on https://krishyadav2006-0.github.io/

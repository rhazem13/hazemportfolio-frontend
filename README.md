# Hazem Ragab's portfolio

The source for [hazem-ragab.pages.dev](https://hazem-ragab.pages.dev/). A toy street on a turntable: the shopfronts are the websites I make, and behind them is the engine room that keeps them open. Visitors can spin it, push the people, name the empty shop and switch an engine off.

## Stack

Angular 22 with static prerendering and SCSS, plus three.js for the street. All content is in the prerendered HTML. The 3D loads after the page and is optional: without WebGL the page shows pictures, and the engine switches still work. The production site is a static build on Cloudflare Pages.

## Local development

```bash
npm ci
npm start
```

Run `npm test -- --watch=false` and `npm run build` before deployment. The build output used by Cloudflare Pages is `dist/hazemportfolio-frontend/browser`.

On Windows, keep the checkout in a short folder path. Past 260 characters Node cannot read some nested packages and the build stops with `ERR_PACKAGE_IMPORT_NOT_DEFINED`.

## Updating content

- All text and facts: `src/app/content.ts`
- Address of a concept site: its `url` in `SITES`, in the same file. No link is shown while it is empty
- Page layout: `src/app/app.component.html` and `.scss`
- CV: replace `src/assets/Hazem_Ragab_Resume.pdf`
- Search and social metadata: `src/index.html`

## The street

- `src/app/world/town.ts`: the rules (who walks where, which engine carries whom). No rendering, covered by tests
- `src/app/world/models.ts`: every object, modelled in code
- `src/app/world/scene.ts`: camera, light, dragging and drawing
- `src/app/world/world.service.ts`: connects the page to the street, and loads the 3D

The pictures in `src/assets/town` are stills of the same scene, used until the 3D is ready.

## Credits

[three.js](https://github.com/mrdoob/three.js) (MIT). Typefaces: Anybody and Hanken Grotesk, both under the SIL Open Font License 1.1.

Keep professional claims and measurements defensible. Client code and internal company architecture are intentionally omitted.

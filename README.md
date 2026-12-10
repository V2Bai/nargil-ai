# نارگیل | Nargil AI

Standalone Persian, offline Studio demo. Requirements are Node 22.12+ or 24 and npm.

```sh
npm ci
npm test
npm run build
npm run preview
```

Vite writes a ready-to-serve export to `dist/`. The deployable root contains
`index.html`, `.nojekyll` and all required assets. Asset paths are relative and
hash navigation keeps deep links available on Pages. The local Vite preview uses
`/nargil-ai/`. For Pages, use a dedicated branch containing **only** the files
inside `dist/`, then select **Deploy from a branch** and that branch's root in
Settings → Pages.

`src/domain.ts`, `src/demo.ts`, and `src/fixtures.ts` hold platform-neutral
types, example assets and rules. React owns routing, interactions, presentation,
persistence and the progress animation. Runtime and artwork notices are in
`public/`.

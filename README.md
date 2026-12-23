# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## GitHub Pages copy

The same code builds a static copy for GitHub Pages (`.github/workflows/deploy-pages.yml`):

```
bun install
bun scripts/pages-prebuild.ts      # unpacks media-pack/*.tar into public/media, writes public/resume.pdf
PAGES_BUILD=1 VITE_STATIC_HOST=1 bunx vite build
bun scripts/pages-postbuild.ts dist/client
```

On Pages nothing runs on a server: the contact form is replaced by a LinkedIn link, the résumé PDF is
written at build time and GitHub activity is read by the browser. Photos and the two plate models live in
`media-pack/*.tar` (made with `scripts/pages-pack.ts`).

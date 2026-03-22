# Jellyfin Karaoke Frontend (Early Alpha)

**⚠️ EARLY ALPHA – NOT FOR PRODUCTION USE ⚠️**

This is a modern React-based karaoke frontend for Jellyfin, designed to look and feel like a contemporary streaming service. It is in an early alpha state: expect bugs, missing features, and breaking changes.

## Features
- Modern, responsive UI (React + Vite + Bootswatch Slate)
- Full i18n (English/German, auto-detects browser language)
- Robust, fast server-side search for songs
- Favorites and Recently Played (strictly via Jellyfin API)
- Karaoke lyrics view: 7 lines, current line highlighted, auto-advance
- Songs without lyrics are greyed out, not clickable, and show a badge
- Error/loading states and accessibility

## Requirements
- Node.js 18+
- A running Jellyfin server (tested with Jellyfin 10.8+)

## Getting Started
1. Clone this repository:
  ```sh
  git clone <repo-url>
  cd jellyfinKaraoke
  ```
2. Install dependencies:
  ```sh
  npm install
  ```
3. Configure environment variables:
  - Copy `.env.example` to `.env` and set `VITE_JELLYFIN_URL` to your Jellyfin server URL.
4. Start the development server:
  ```sh
  npm run dev
  ```
5. Build for production:
  ```sh
  npm run build
  ```

## Known Issues / Limitations
- Many features are incomplete or experimental
- No mobile support yet
- No user management (login only, no registration)
- No deployment instructions (alpha only)

## Contributing
Contributions are welcome, but please note this is an early alpha. Expect force-pushes and major changes.

## License
MIT

---
**This project is not affiliated with Jellyfin.**
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

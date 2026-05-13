# Slim Pickins — Fashion AI

A React web app that collects style preferences and context, then calls **Google Gemini** to return curated fashion recommendations with reasoning, product cards, and links.

## Prerequisites

- **Node.js** LTS (20.x or 22.x recommended) — [nodejs.org](https://nodejs.org/)
- **npm** (bundled with Node)

For a step-by-step checklist you can hand to someone else, see **`requirements.txt`** in this folder.

## Quick start

1. Open a terminal in this directory (the one that contains `package.json`).

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a **`.env`** file in this same directory (never commit real keys):

   ```env
   VITE_GEMINI_API_KEY=your_key_here
   ```

   Optional, if your build uses a second key:

   ```env
   VITE_GEMINI_API_KEY_2=optional_second_key
   ```

   Create keys at [Google AI Studio](https://aistudio.google.com/app/apikey).

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open the URL Vite prints (typically `http://localhost:5173`).

If `VITE_GEMINI_API_KEY` is missing or still a placeholder, the app shows a banner at the top until a valid key is set.

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Local dev server with hot reload     |
| `npm run build`   | Production build to `dist/`          |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Run ESLint on the project            |

## Tech stack

- **React** + **Vite**
- **Tailwind CSS** for styling
- **Google Generative AI** (`@google/generative-ai`) for recommendations
- **Motion** / **Framer Motion** for animations
- **Radix UI**-style primitives, **Lucide** icons, **Geist** font

## Project layout (high level)

- `src/App.jsx` — Shell, background, API key banner, results flow
- `src/components/InputForm/` — User input and submit
- `src/components/Results/` — Grid, cards, reasoning panel, skeletons
- `src/hooks/useFashionRecommendation.js` — Gemini request orchestration
- `src/utils/geminiPrompt.js` — Prompt and response shaping
- `src/components/UI/` — Shared UI (for example light rays background)

Path alias **`@/`** maps to `src/` (see `vite.config.js`).

## Sharing the project

When you zip or clone the repo for someone else:

- Include **`package.json`** and **`package-lock.json`** so `npm install` reproduces dependencies.
- Do **not** include **`.env`** or **`node_modules/`**; they should create `.env` locally and run `npm install`.

## License

Private project unless you add an explicit license file.

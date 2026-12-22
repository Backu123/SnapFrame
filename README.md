# 📸 SnapFrame • Cute Photobooth Web App

SnapFrame is a modern, playful photobooth kiosk web application designed with love. Styled after Korean instant photobooths, it features chunky pill buttons, die-cut sticker wordmarks, themed photo strip frames, live camera capture with real-time filters, interactive sticker decoration, and QR code downloads.

---

## ✨ Features

- **Front Page (`/`)**: Centered welcome card with the die-cut "SnapFrame" sticker wordmark, tagline *"Snap. Smile. Enjoy."*, and coral-pink "Tap to Start" button.
- **Theme Selection (`/themes`)**: 4 selectable photobooth themes (*Ohana*, *Dream*, *Flower Shop*, *Cute Pastel*) with custom frame colors and radio button selectors.
- **Photobooth (`/booth`)**:
  - Mirrored camera preview with front/back camera flipping.
  - Live CSS filters (*None*, *B&W*, *Vintage*, *Cool*, *Warm*).
  - Safari-safe offscreen pixel transformation engine guaranteeing cross-browser color fidelity.
  - 3-second animated circular countdown and realistic camera flash animation.
  - 4-photo continuous capture flow with individual shot retake support.
- **Decorate Stage (`/design`)**:
  - Vertical 4-photo strip rendered via `react-konva`.
  - Draggable, resizable (with corner transformer), and rotatable stickers.
  - Support for emojis, custom captions with color selection, and folder-based SVG/PNG stickers (`public/stickers.json`).
  - Bring-to-front and sticker delete controls.
- **Download & Share (`/download`)**:
  - High-resolution strip canvas preview tilted to mimic a real photo strip.
  - Instant QR code generated via `qrcode.react` pointing to `${origin}/strip/${id}`.
  - "Download PNG" direct blob export and native Web Share API integration.
- **Session Timer**: 99-second countdown badge with a friendly 10-second inactivity modal ("Still there?") to keep the kiosk ready for the next guest.
- **Backend Practice Stubs**:
  - Single strip viewer (`/strip/:id`) and community gallery (`/gallery`) with loading and empty states.
  - In-memory service (`src/services/stripService.js`) with explicit `// TODO(backend):` markers.
  - Complete Supabase practice roadmap in [`docs/BACKEND_PRACTICE.md`](./docs/BACKEND_PRACTICE.md).

---

## 🛠️ Tech Stack

- **Framework**: [Vite](https://vite.dev/) + React 19 (JavaScript)
- **Routing**: [React Router](https://reactrouter.com/) v7
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4 (`@tailwindcss/vite`)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Interactive Canvas**: [react-konva](https://github.com/konvajs/react-konva) & [Konva](https://konvajs.org/)
- **QR Code**: [qrcode.react](https://github.com/zpao/qrcode.react)
- **Camera API**: Native browser `navigator.mediaDevices.getUserMedia`
- **Fonts**: [Fredoka](https://fonts.google.com/specimen/Fredoka) & [Nunito](https://fonts.google.com/specimen/Nunito) via Google Fonts

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js 18+** installed.

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Build for Production & Linting
```bash
npm run lint   # Runs oxlint
npm run build  # Builds optimized production bundle in /dist
```

---

## 🎨 Customizing Stickers & Themes

### Adding Custom Stickers
Any PNG or SVG placed in `public/stickers/<category>/` will automatically appear in the Decorate palette when declared in `public/stickers.json`:

```json
{
  "categories": [
    {
      "id": "my-stickers",
      "name": "My Stickers",
      "stickers": [
        {
          "id": "cute-cat",
          "name": "Cute Cat",
          "src": "/stickers/my-stickers/cat.png",
          "type": "image"
        }
      ]
    }
  ]
}
```

### Adding New Themes
Themes are configured in `src/config.js` (`THEMES` array) and paired with CSS variables in `src/index.css`:
```css
html[data-theme="my-new-theme"] {
  --theme-primary: #FF758C;
  --theme-frame-bg: #FFF0F5;
  --theme-frame-border: #FF758C;
  --theme-frame-text: #881337;
}
```

---

## 📚 Backend Practice (Supabase)
To connect this app to real cloud storage and a PostgreSQL database, see the step-by-step practice guide in:
👉 [`docs/BACKEND_PRACTICE.md`](./docs/BACKEND_PRACTICE.md)

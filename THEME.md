# Dark Glassmorphism Theme

## Overview
The application now supports a dark mode with a glass‑morphism aesthetic.

- **Glass colors** are defined in `tailwind.config.js` under the `glass` palette (`bg-glass`, `bg-glass-dark`).
- A **ThemeContext** (`src/context/ThemeContext.jsx`) provides a `theme` state (`light` | `dark`) and a `toggleTheme` function. The preference is persisted in `localStorage` and applied by adding/removing the `dark` class on the `<html>` element.
- The **ThemeProvider** wraps the whole app (see `src/main.jsx`).
- The **Navbar** now uses a glass background (`bg-glass` / `dark:bg-glass-dark`) and includes a toggle button with Sun/Moon icons.
- UI components such as **ProductCard** have been updated to use the glass background (`bg-glass` and `dark:bg-glass-dark`).

## How to use
- Click the toggle button (crescent / sun icon) in the top‑right corner of the navigation bar to switch between light and dark themes.
- The selected theme is saved, so reloading the page restores the previous choice.

## Tailwind Configuration
```js
// tailwind.config.js (excerpt)
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { /* ... */ },
        beige: { /* ... */ },
        gold: { /* ... */ },
        // glass palette for glass‑morphism
        glass: {
          DEFAULT: 'rgba(255,255,255,0.12)',
          light: 'rgba(255,255,255,0.08)',
          dark: 'rgba(0,0,0,0.4)',
        },
        // other colors …
      },
    },
  },
  plugins: [],
};
```

## Files Modified
- `src/context/ThemeContext.jsx` – new file implementing the context.
- `src/main.jsx` – imports and wraps the app with `<ThemeProvider>`.
- `src/App.jsx` – unchanged, theme is applied globally.
- `src/components/common/Navbar.jsx` – updated header styling, added theme toggle button, updated imports.
- `src/components/customer/ProductCard.jsx` – now uses `bg-glass` and `dark:bg-glass-dark`.
- `tailwind.config.js` – added `glass` color palette.

## Next Steps
- Review other components (e.g., modals, sidebars) and replace solid background colors with `bg-glass` / `dark:bg-glass-dark` if desired.
- Optionally add a transition effect on theme change (e.g., `transition-colors duration-300`).
- Run `npm run dev` to test the UI locally.

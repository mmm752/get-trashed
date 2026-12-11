import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

// Fonts are bundled so the app works with no internet.
import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/shrikhand/latin-ext-400.css';
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/rubik/latin-800.css';
import '@fontsource/rubik/latin-ext-400.css';
import '@fontsource/rubik/latin-ext-500.css';
import '@fontsource/rubik/latin-ext-700.css';
import '@fontsource/rubik/latin-ext-800.css';
import './styles.css';

import App from './App';
import { preloadMascot } from './assets';
import { soundOnTaps, unlockAudio } from './sound';

// iOS only shows :active (button squish) when a touch listener exists.
document.addEventListener('touchstart', () => {}, { passive: true });

preloadMascot();
unlockAudio();
soundOnTaps();
// Offline cache. Some places (like an embedded preview) forbid service workers: then the app just runs online.
try {
  if ('serviceWorker' in navigator) registerSW({ immediate: true, onRegisterError: () => {} });
} catch {
  /* no offline cache here, fine */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

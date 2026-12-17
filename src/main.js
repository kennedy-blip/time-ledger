/**
 * main.js — TIME-LEDGER entry point. No network calls, no CDN scripts, no
 * remote fonts. Registers the versioned same-origin service worker.
 */
import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';

const app = mount(App, { target: document.getElementById('app') });

if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* offline caching unavailable — app still works online */
    });
  });
}

export default app;

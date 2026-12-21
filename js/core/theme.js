import { get, set } from './store.js';
import { bi } from './render.js';
import { UI } from './i18n.js';

export function initTheme(button) {
  const root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches);
  const label = () => button.replaceChildren(bi(isDark() ? UI.light : UI.dark));
  const saved = get('theme');
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  label();
  button.addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; set('theme', root.dataset.theme); label(); });
  mq.addEventListener('change', label);
}

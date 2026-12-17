import { get, set } from './store.js';

export function initTheme(button) {
  const root = document.documentElement;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches;
  const label = () => { button.textContent = isDark() ? 'Đổi nền sáng' : 'Đổi nền tối'; };
  const saved = get('theme');
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  label();
  button.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    set('theme', root.dataset.theme);
  });
  mq.addEventListener('change', label);
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}

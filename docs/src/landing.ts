import { createApp } from 'vue';
import Landing from './Landing.vue';
import './landing.css';

let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try {
  const saved = localStorage.getItem('lg-theme');
  if (saved === 'dark' || saved === 'light') theme = saved;
} catch { /* The system preference still applies without storage. */ }
document.documentElement.dataset.theme = theme;
document.getElementById('theme-color')?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');

createApp(Landing).mount('#app');

import React from 'react';
import ReactDOM from 'react-dom/client';
import { MaintenancePage } from './MaintenancePage';
import './styles.css';

document.title = 'Rise & Shine Housekeeping | Coming Soon';
let meta = document.querySelector('meta[name="robots"]');
if (!meta) {
  meta = document.createElement('meta');
  meta.setAttribute('name', 'robots');
  document.head.appendChild(meta);
}
meta.setAttribute('content', 'noindex, nofollow');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MaintenancePage />
  </React.StrictMode>
);

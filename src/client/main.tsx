import React from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './app';
import './styles.css';

const root = document.getElementById('root');
if(root == null) throw new Error('Root 要素が見つかりません');

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

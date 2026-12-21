import React from 'react';
import ReactDOM from 'react-dom/client';
import { initTilt } from './utils/effects';
import App from './App';

initTilt();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

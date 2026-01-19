
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  const errorDiv = document.createElement('div');
  errorDiv.style.color = 'red';
  errorDiv.style.padding = '20px';
  errorDiv.innerText = 'Critical Error: Could not find root element.';
  document.body.appendChild(errorDiv);
} else {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    console.error("React Render Error:", err);
    rootElement.innerHTML = `<div style="color: red; padding: 20px; background: #111;">
      <h1 style="color: white">Application Error</h1>
      <pre style="color: #ff4444">${err instanceof Error ? err.message : String(err)}</pre>
    </div>`;
  }
}

// Global error handler for catching uncaught exceptions
window.onerror = function (message, source, lineno, colno, error) {
  console.error("Uncaught error:", error);
  const root = document.getElementById('root');
  if (root && root.innerHTML === '') {
    root.innerHTML = `<div style="color: red; padding: 20px; background: #111;">
      <h1 style="color: white">Uncaught Exception</h1>
      <p style="color: #ff4444">${message}</p>
      <p style="color: #888; font-size: 10px;">${source}:${lineno}</p>
    </div>`;
  }
};

import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Load integration test utilities in development
if (import.meta.env.DEV) {
  import('./utils/integration-test.js');
}

// Render app
const rootElement = document.getElementById('root');
const root = createRoot(rootElement);
root.render(<App />);

// HMR cleanup - prevent duplicate connections on hot reload
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    console.log('🔥 HMR: Cleaning up before reload');
    // Don't disconnect - let the new module reuse the connection
  });
}

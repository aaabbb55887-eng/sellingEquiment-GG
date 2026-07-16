import { createRoot } from 'react-dom/client';
import { setDefaultHeaders } from '@workspace/api-client-react';

import App from './App';

// Per-browser session key so the server can scope carts and orders to this client.
const SESSION_KEY_STORAGE = 'netforge_session_key';
let sessionKey = localStorage.getItem(SESSION_KEY_STORAGE);
if (!sessionKey) {
  sessionKey = crypto.randomUUID();
  localStorage.setItem(SESSION_KEY_STORAGE, sessionKey);
}
setDefaultHeaders({ 'x-session-key': sessionKey });

import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

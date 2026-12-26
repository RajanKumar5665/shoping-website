import { ClerkProvider } from '@clerk/react';
import ClerkSession from "./components/auth/ClerkSession"
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './store/store.js'
import { Toaster } from '@/components/ui/sonner'

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const app = (
  <BrowserRouter>
    <Provider store={store}>
      {key && <ClerkSession />}
      <App />
      <Toaster position="bottom-right" richColors />
    </Provider>
  </BrowserRouter>
);

createRoot(document.getElementById('root')).render(
  key ? <ClerkProvider publishableKey={key} afterSignOutUrl="/"
    appearance={{ variables: { colorPrimary: "#52172a" } }}>{app}</ClerkProvider> : app
);

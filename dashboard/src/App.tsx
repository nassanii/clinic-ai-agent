import { BrowserRouter, Route, Routes } from 'react-router';

import { SentryTestPage } from './pages/SentryTestPage';
import { StatusPage } from './pages/StatusPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StatusPage />} />
        {import.meta.env.DEV && <Route path="/debug/sentry-error" element={<SentryTestPage />} />}
      </Routes>
    </BrowserRouter>
  );
}

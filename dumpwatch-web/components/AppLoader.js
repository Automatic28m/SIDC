'use client';

import dynamic from 'next/dynamic';

// The map and the saved records live in the browser, so nothing here is rendered on the server.
const App = dynamic(() => import('./App'), { ssr: false, loading: () => <p className="p-6">กำลังโหลด…</p> });

export default function AppLoader() {
  return <App />;
}

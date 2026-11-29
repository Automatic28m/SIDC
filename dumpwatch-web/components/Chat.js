'use client';

import { useState } from 'react';
import { callAI } from '@/lib/ai/client';

// Question box over the mock retrieval service. The reply lists the sources it used.
export default function Chat({ role, labs, label }) {
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    let reply;
    try { reply = await callAI('ask', { question: q, role, labs }); } catch { reply = { answer: 'ระบบตอบไม่ได้ในขณะนี้', sources: [] }; }
    setTurns((t) => [...t, { q, ...reply }]);
    setQuestion('');
    setBusy(false);
  };
  return (
    <>
      <div aria-live="polite">
        {turns.map((t, i) => (
          <div key={i}>
            <div className="bubble bubble-me">{t.q}</div>
            <div className="bubble"><span className="tag">AI จำลอง</span>{'\n'}{t.answer}
              {t.sources.length > 0 && <small className="block">ที่มา: {t.sources.map((s) => `${s.title} (${s.source})`).join(' · ')}</small>}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={ask}>
        <label>{label}<input className="field" type="text" value={question} onChange={(e) => setQuestion(e.target.value)} /></label>
        <button className="btn" disabled={busy}>ถาม</button>
      </form>
    </>
  );
}

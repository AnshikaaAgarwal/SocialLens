import React, { useState, useRef, useEffect } from "react";
import { Bot, MessageSquare, X, Send } from "lucide-react";
import { useStore } from "../store";
import { caseChat } from "../api";

export default function Chatbot() {
  const { caseId } = useStore();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([
    { who: "bot", text: "Hi! I can summarize this case. Try: 'sentiment', 'top hashtags', 'top influencer', 'anomalies'." }
  ]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, open]);

  const send = async (e) => {
    e?.preventDefault();
    const text = q.trim();
    if (!text || !caseId) return;
    setMsgs((m) => [...m, { who: "me", text }]);
    setQ("");
    setBusy(true);
    try {
      const r = await caseChat(caseId, text);
      setMsgs((m) => [...m, { who: "bot", text: r.data.answer }]);
    } catch {
      setMsgs((m) => [...m, { who: "bot", text: "Could not reach server." }]);
    } finally { setBusy(false); }
  };

  return (
    <>
      {!open && (
        <button className="chatfab" title="Analytics chatbot" onClick={() => setOpen(true)}>
          <MessageSquare size={22} />
        </button>
      )}
      {open && (
        <div className="chatbox">
          <div className="head">
            <Bot size={18} /> <b>Analytics Assistant</b>
            <span style={{ flex: 1 }} />
            <button onClick={() => setOpen(false)}
              style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer" }}>
              <X size={18} />
            </button>
          </div>
          <div className="body" ref={bodyRef}>
            {msgs.map((m, i) => <div key={i} className={`msg ${m.who}`}>{m.text}</div>)}
            {busy && <div className="msg bot">…</div>}
          </div>
          <form onSubmit={send}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your case…" />
            <button type="submit" disabled={busy}><Send size={16} /></button>
          </form>
        </div>
      )}
    </>
  );
}

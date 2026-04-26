import React, { useState } from "react";
import { useStore } from "../store";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function Login() {
  const { doLogin, doRegister } = useStore();
  const nav = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("demo@sma.io");
  const [password, setPassword] = useState("demo123");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      if (mode === "login") await doLogin(email, password);
      else await doRegister(email, name || email.split("@")[0], password);
      nav("/dashboard");
    } catch (ex) {
      setErr(ex?.response?.data?.detail || "Authentication failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={submit}>
        <div className="row" style={{ marginBottom: 8 }}>
          <div className="logo" style={{
            width: 40, height: 40, borderRadius: 12,
            background: "var(--grad)", display: "grid", placeItems: "center",
            color: "white", fontWeight: 800
          }}>SL</div>
          <div>
            <h1>Welcome to SocialLens</h1>
            <p style={{ margin: 0 }}>Social Media Analytics Suite</p>
          </div>
        </div>

        {mode === "register" && (
          <div className="field">
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Analyst" />
          </div>
        )}
        <div className="field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {err && <div className="pill neg" style={{ display: "block", marginBottom: 10 }}>{err}</div>}

        <button className="btn" style={{ width: "100%", justifyContent: "center" }} disabled={busy}>
          <Sparkles size={16} /> {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <div className="switch">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <a onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </a>
        </div>
        <div className="demo">Demo: demo@sma.io / demo123</div>
      </form>
    </div>
  );
}

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as api from "./api";

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cases, setCases] = useState([]);
  const [caseId, setCaseId] = useState(() => Number(localStorage.getItem("sma_case") || 0) || null);
  const [snapshot, setSnapshot] = useState(null);

  // bootstrap session
  useEffect(() => {
    const tok = localStorage.getItem("sma_token");
    if (!tok) { setAuthReady(true); return; }
    api.me().then(r => setUser(r.data)).catch(() => {})
       .finally(() => setAuthReady(true));
  }, []);

  const refreshCases = useCallback(async () => {
    if (!user) return;
    const r = await api.listCases();
    setCases(r.data);
    if (!r.data.find(c => c.id === caseId) && r.data[0]) {
      setCaseId(r.data[0].id);
      localStorage.setItem("sma_case", String(r.data[0].id));
    }
  }, [user, caseId]);

  useEffect(() => { if (user) refreshCases(); }, [user, refreshCases]);

  const refreshSnapshot = useCallback(async () => {
    if (!caseId) return;
    try {
      const r = await api.caseSnapshot(caseId);
      setSnapshot(r.data || null);
    } catch { setSnapshot(null); }
  }, [caseId]);

  useEffect(() => {
    if (caseId) {
      localStorage.setItem("sma_case", String(caseId));
      refreshSnapshot();
    } else {
      setSnapshot(null);
    }
  }, [caseId, refreshSnapshot]);

  const doLogin = async (email, password) => {
    const r = await api.login(email, password);
    localStorage.setItem("sma_token", r.data.token);
    setUser(r.data.user);
  };
  const doRegister = async (email, name, password) => {
    const r = await api.register(email, name, password);
    localStorage.setItem("sma_token", r.data.token);
    setUser(r.data.user);
  };
  const logout = () => {
    localStorage.removeItem("sma_token");
    localStorage.removeItem("sma_case");
    setUser(null); setCases([]); setCaseId(null); setSnapshot(null);
  };

  const analyzeCurrent = async () => {
    if (!caseId) return null;
    const r = await api.analyzeCase(caseId);
    setSnapshot(r.data);
    return r.data;
  };

  const currentCase = cases.find(c => c.id === caseId) || null;

  return (
    <Ctx.Provider value={{
      user, authReady, doLogin, doRegister, logout,
      cases, refreshCases, caseId, setCaseId, currentCase,
      snapshot, refreshSnapshot, analyzeCurrent,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);

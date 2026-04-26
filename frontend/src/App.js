
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { StoreProvider, useStore } from "./store";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Cases from "./pages/Cases";
import Overview from "./pages/Overview";
import Sentiment from "./pages/Sentiment";
import Trends from "./pages/Trends";
import Network from "./pages/Network";
import Recommendation from "./pages/Recommendation";
import FakeNews from "./pages/FakeNews";
import Segmentation from "./pages/Segmentation";
import Visualization from "./pages/Visualization";
import Ads from "./pages/Ads";
import Influencer from "./pages/Influencer";
import Realtime from "./pages/Realtime";
import Competitor from "./pages/Competitor";
import Prediction from "./pages/Prediction";

function Protected({ children }) {
  const { user, authReady } = useStore();
  if (!authReady) return <div style={{ padding: 40 }}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, authReady } = useStore();
  if (!authReady) return <div style={{ padding: 40 }}>Loading…</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route element={<Protected><Layout /></Protected>}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/sentiment" element={<Sentiment />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/network" element={<Network />} />
            <Route path="/recommendation" element={<Recommendation />} />
            <Route path="/fake-news" element={<FakeNews />} />
            <Route path="/segmentation" element={<Segmentation />} />
            <Route path="/visualization" element={<Visualization />} />
            <Route path="/ads" element={<Ads />} />
            <Route path="/influencer" element={<Influencer />} />
            <Route path="/realtime" element={<Realtime />} />
            <Route path="/competitor" element={<Competitor />} />
            <Route path="/prediction" element={<Prediction />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}


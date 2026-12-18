import { Navigate, Route, Routes } from "react-router-dom";
import { useStore } from "./store/Store";
import { Toasts } from "./components/ui";
import Welcome from "./pages/Welcome";
import AppShell from "./layout/AppShell";

export default function App() {
  const S = useStore();
  if (!S.ready) {
    return (
      <div className="boot">
        <div className="lx-mark">S</div>
        <span>{S.error ? "Could not load the portal: " + S.error : "Loading…"}</span>
      </div>
    );
  }
  return (
    <>
      <Routes>
        <Route path="/" element={S.auth ? <Navigate to="/portal/overview" replace /> : <Welcome />} />
        <Route path="/portal" element={<Navigate to="/portal/overview" replace />} />
        <Route path="/portal/:page" element={<AppShell />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toasts />
    </>
  );
}

import { useEffect, useRef } from "react";
import { ICONS } from "../utils/icons";
import { useStore } from "../store/Store";

export const Icon = ({ name, className = "", size }) => (
  <svg className={"ic " + className} viewBox="0 0 24 24" style={size ? { width: size, height: size } : undefined} aria-hidden="true">
    <path d={ICONS[name] || ""} />
  </svg>
);

const BADGE = {
  Paid: "b-green", Released: "b-green", Approved: "b-green", Verified: "b-green", Active: "b-green", Answered: "b-green",
  Due: "b-amber", Pending: "b-amber", Open: "b-amber", Scheduled: "b-grey", Rejected: "b-red", "One time": "b-gold",
  "First ID": "b-blue", "Additional ID": "b-grey", "New investor": "b-blue", "Existing investor": "b-grey",
};
export const Badge = ({ s }) => <span className={"badge " + (BADGE[s] || "b-grey")}>{s}</span>;

export const Kpi = ({ l, v, s, cls = "", hl = false }) => (
  <div className={"kpi " + (hl ? "hl" : "")}>
    <div className="kpi-l">{l}</div>
    <div className="kpi-v num">{v}</div>
    <div className={"kpi-s " + cls}>{s}</div>
  </div>
);

export const PageHead = ({ title, sub, children }) => (
  <div className="ph">
    <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
    {children && <div className="acts">{children}</div>}
  </div>
);

export const Empty = ({ children }) => <div className="empty">{children}</div>;

/** Centered dialog with a scrim. Esc closes it. */
export function Modal({ onClose, wide, title, sub, children, footer, asForm, onSubmit, className = "" }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  const Tag = asForm ? "form" : "div";
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <Tag className={"modal " + (wide ? "wide " : "") + className} role="dialog" aria-modal="true" aria-label={title}
        noValidate={asForm || undefined} onSubmit={asForm ? (e) => { e.preventDefault(); onSubmit(); } : undefined}>
        {title && (
          <div className="mh">
            <div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>
            <button type="button" className="x" onClick={onClose} aria-label="Close">×</button>
          </div>
        )}
        {children}
        {footer && <div className="mf">{footer}</div>}
      </Tag>
    </>
  );
}

/** Closes when clicking outside. */
export function useOutside(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, onClose]);
  return ref;
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <div className="ti">✓</div>
          <div><b>{t.t}</b>{t.s && <span>{t.s}</span>}</div>
        </div>
      ))}
    </div>
  );
}

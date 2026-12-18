import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../components/ui";
import { useStore } from "../store/Store";
import * as api from "../services/api";
import { mask } from "../utils/format";

const ROLES = {
  admin: { t: "Super Admin", s: "Head office · approvals, payouts and reports", i: "shield" },
  investor: { t: "Investor", s: "Track your investments and monthly returns", i: "invest" },
  crm: { t: "District CRM", s: "Manage investors and IBs in your district", i: "map" },
};

export default function LoginSheet({ onClose }) {
  const { db, actions, toast, dName } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState("role");
  const [role, setRole] = useState(null);
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [code, setCode] = useState(null);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const boxes = useRef([]);

  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const demoPhone = (r) => (r === "admin" ? db.staff[0].phone : r === "investor" ? db.investors[0].phone : db.crms[1]?.phone || "");

  /** Who owns this number, for the chosen role. */
  const findUser = (r, p) => {
    if (r === "admin") { const s = db.staff.find((x) => x.phone === p); return s && { ...s, code: s.id, role: "Super Admin" }; }
    if (r === "crm") { const c = db.crms.find((x) => x.phone === p); return c && { name: c.name, phone: c.phone, code: c.id, dist: c.dist, role: "CRM" }; }
    const i = db.investors.find((x) => x.phone === p); return i && { ...i };
  };

  const pick = (r) => { setRole(r); setPhone(demoPhone(r)); setErr(""); setStep("phone"); };

  const send = async (e) => {
    e?.preventDefault();
    const p = phone.replace(/\D/g, "");
    if (p.length !== 10) return setErr("Enter a 10-digit mobile number.");
    if (!findUser(role, p)) return setErr("This number is not registered for " + ROLES[role].t + " login.");
    setBusy(true);
    try {
      const r = await api.sendOtp(role, p);
      setCode(r.demoCode); setDigits(["", "", "", "", "", ""]); setErr(""); setWait(30); setStep("otp");
      toast("OTP sent", "SMS to " + mask(p));
      setTimeout(() => boxes.current[0]?.focus(), 40);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const verify = async (e) => {
    e.preventDefault();
    const c = digits.join("");
    if (c.length !== 6) return setErr("Enter all 6 digits.");
    setBusy(true);
    const ok = await api.verifyOtp(role, phone, c, code);
    setBusy(false);
    if (!ok) return setErr("Wrong OTP. Check the SMS and try again.");
    const user = findUser(role, phone);
    actions.signIn(role, user);
    toast("Signed in", user.name + " · " + ROLES[role].t + (role === "crm" ? " · " + dName(user.dist) : ""));
    nav("/portal/overview");
    window.scrollTo(0, 0);
  };

  const setDigit = (i, v) => {
    v = v.replace(/\D/g, "").slice(-1);
    setDigits((d) => { const n = [...d]; n[i] = v; return n; });
    if (v && boxes.current[i + 1]) boxes.current[i + 1].focus();
  };
  const paste = (e) => {
    const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!t) return;
    e.preventDefault();
    setDigits((d) => d.map((x, j) => t[j] ?? x));
    boxes.current[Math.min(t.length, 5)]?.focus();
  };

  const title = step === "role" ? "I am a…" : ROLES[role].t;

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal sheet" role="dialog" aria-modal="true" aria-label={"Login: " + title}>
        <div className="lg-band">
          <div className="lx-mark sm">S</div>
          <div>
            <div className="lg-name">{db.settings.company}</div>
            <div className="lg-tag">Secure login</div>
          </div>
          <button className="x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="sheet-h">
          <small>{step === "role" ? "Login" : "I am a"}</small>
          <h3>{title}</h3>
        </div>

        {step === "role" && (
          <div className="mb">
            <div className="role-pick">
              {Object.entries(ROLES).map(([k, v]) => (
                <button className="role" key={k} onClick={() => pick(k)}>
                  <div className="ri"><Icon name={v.i} /></div>
                  <div><b>{v.t}</b><span>{v.s}</span></div>
                  <span className="chev"><Icon name="chev" /></span>
                </button>
              ))}
            </div>
            <p className="hint">IBs do not have a login. Their one-time referral income is managed by the Super Admin.</p>
          </div>
        )}

        {step === "phone" && (
          <form className="mb" onSubmit={send} noValidate>
            <div className="field">
              <label htmlFor="lgPhone">Registered mobile number</label>
              <div className="pfx"><span>+91</span>
                <input className="input num" id="lgPhone" inputMode="numeric" maxLength={10} autoComplete="tel" autoFocus
                  value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="10-digit number" />
              </div>
              <span className={"hint " + (err ? "err" : "")}>{err || "We'll send a 6-digit OTP to this number by SMS."}</span>
            </div>
            <button className="btn gold" type="submit" disabled={busy} style={{ width: "100%", padding: 13 }}>Send OTP</button>
            {api.usingDemoData && (
              <div className="demo-otp"><Icon name="phone" />
                <span>
                  {role === "crm"
                    ? <>Demo CRM numbers: {db.crms.slice(0, 4).map((c, i) => <span key={c.id}>{i ? " · " : ""}<b className="sm">{c.phone}</b> {dName(c.dist)}</span>)}</>
                    : <>Demo number for {ROLES[role].t}: <b className="sm">{demoPhone(role)}</b></>}
                </span>
              </div>
            )}
            <button type="button" className="linkbtn" onClick={() => { setStep("role"); setErr(""); }}>← Choose another login</button>
          </form>
        )}

        {step === "otp" && (
          <form className="mb" onSubmit={verify} noValidate>
            <p style={{ fontSize: 13, color: "var(--fg-2)" }}>
              Enter the 6-digit OTP sent by SMS to <b>{mask(phone)}</b>.{" "}
              <button type="button" className="linkbtn" onClick={() => { setStep("phone"); setErr(""); }}>Change</button>
            </p>
            <div className="otp" onPaste={paste}>
              {digits.map((d, i) => (
                <input key={i} ref={(el) => (boxes.current[i] = el)} className="input num" inputMode="numeric" maxLength={1}
                  aria-label={"OTP digit " + (i + 1)} autoComplete={i ? "off" : "one-time-code"} value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Backspace" && !d && boxes.current[i - 1]) boxes.current[i - 1].focus(); }} />
              ))}
            </div>
            <span className={"hint " + (err ? "err" : "")}>{err || "The OTP is valid for 5 minutes."}</span>
            <button className="btn gold" type="submit" disabled={busy} style={{ width: "100%", padding: 13 }}>Verify &amp; Login</button>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", fontSize: 13 }}>
              <span className="muted">Didn't get it?</span>
              <button type="button" className="linkbtn" disabled={wait > 0} onClick={send}>{wait > 0 ? `Resend OTP in ${wait}s` : "Resend OTP"}</button>
            </div>
            {api.usingDemoData && (
              <div className="demo-otp"><Icon name="phone" /><span>Demo only, no SMS is sent. Your OTP is <b className="num">{code}</b></span></div>
            )}
          </form>
        )}
      </div>
    </>
  );
}

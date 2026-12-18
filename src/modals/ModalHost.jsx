import { useState } from "react";
import { useStore } from "../store/Store";
import { Modal, Icon } from "../components/ui";
import { DocPaper, useDocs } from "../components/Agreements";
import { PACK, ROI, IBR, TODAY, previewIds } from "../utils/plan";
import { inr, ds, addM } from "../utils/format";

const Phone = ({ id, value, onChange }) => (
  <div className="pfx"><span>+91</span>
    <input className="input num" id={id} inputMode="numeric" maxLength={10} placeholder="10 digits" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} />
  </div>
);

function DistrictSelect({ id, value, onChange, markCrm }) {
  const { db, role, me, crmOf } = useStore();
  return (
    <select className="input" id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {db.districts.filter((d) => role !== "crm" || d.code === me.dist).map((d) => (
        <option key={d.code} value={d.code}>{d.code} · {d.name}{markCrm && crmOf(d.code) ? " (has CRM)" : ""}</option>
      ))}
    </select>
  );
}

function RecordInvestment({ pre, close }) {
  const { db, view, role, me, dist, crmOf, dName, actions } = useStore();
  const [kind, setKind] = useState(pre ? "Existing" : "New");
  const [n, setN] = useState(1);
  const [f, setF] = useState({ name: "", phone: "", dist: role === "crm" ? me.dist : dist || "BUR", city: "", ib: "" });
  const [inv, setInv] = useState(pre || view.investors[0]?.id || "");
  const [err, setErr] = useState("");
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const nextId = "SI-" + (1001 + db.investors.length);
  const ids = kind === "New" ? previewIds(db.investments, nextId, n) : previewIds(db.investments, inv, n);
  const near = db.ibs.filter((b) => b.dist === f.dist), others = db.ibs.filter((b) => b.dist !== f.dist);
  const c = crmOf(f.dist);

  const submit = () => {
    if (kind === "Existing") { if (!inv) return setErr("Choose an investor."); actions.addIds(inv, n); return close(); }
    if (!f.name.trim()) return setErr("Enter the investor's name.");
    if (f.phone.length !== 10) return setErr("Enter a 10-digit mobile number.");
    const e = actions.createInvestor({ name: f.name.trim(), phone: f.phone, dist: f.dist, city: f.city.trim() || dName(f.dist) }, n, f.ib || null);
    if (e) return setErr(e);
    close();
  };

  return (
    <Modal wide asForm onSubmit={submit} onClose={close} title="Record investment" sub="Choose how many ₹10 L IDs were paid for. ₹20 L creates two IDs. Each earns 3% a month."
      footer={<><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn primary" type="submit">Create IDs</button></>}>
      <div className="mb">
        <div className="chips">{["New", "Existing"].map((k) => (
          <button type="button" key={k} className={"chip " + (kind === k ? "on" : "")} onClick={() => { setKind(k); setErr(""); }}>{k === "New" ? "New investor" : "Existing investor · more IDs"}</button>
        ))}</div>
        {kind === "New" ? <>
          <div className="f-row">
            <div className="field"><label htmlFor="mName">Investor name</label><input className="input" id="mName" placeholder="Full name" value={f.name} onChange={(e) => set("name")(e.target.value)} /></div>
            <div className="field"><label htmlFor="mPhone">Mobile number (login)</label><Phone id="mPhone" value={f.phone} onChange={set("phone")} /></div>
          </div>
          <div className="f-row">
            <div className="field"><label htmlFor="mDist">District</label><DistrictSelect id="mDist" value={f.dist} onChange={(v) => setF((x) => ({ ...x, dist: v, ib: "" }))} /></div>
            <div className="field"><label htmlFor="mCity">City / town</label><input className="input" id="mCity" value={f.city} onChange={(e) => set("city")(e.target.value)} /></div>
          </div>
          <div className="f-row">
            <div className="field"><label htmlFor="mAmt">Number of IDs (₹10 L each)</label>
              <select className="input" id="mAmt" value={n} onChange={(e) => setN(+e.target.value)}>{[1, 2, 3, 4, 5].map((k) => <option key={k} value={k}>{k} ID{k > 1 ? "s" : ""} · {inr(k * PACK)}</option>)}</select></div>
            <div className="field"><label htmlFor="mIb">Introduced by (IB code)</label>
              <select className="input" id="mIb" value={f.ib} onChange={(e) => set("ib")(e.target.value)}>
                <option value="">Direct (no IB)</option>
                {near.length > 0 && <optgroup label={dName(f.dist)}>{near.map((b) => <option key={b.id} value={b.id}>{b.id} · {b.name}</option>)}</optgroup>}
                {others.length > 0 && <optgroup label="Other districts">{others.map((b) => <option key={b.id} value={b.id}>{b.id} · {b.name}</option>)}</optgroup>}
              </select></div>
          </div>
          <span className="hint">{c ? `District CRM: ${c.name} (${c.id}) will look after this investor.` : `No CRM in ${dName(f.dist)} yet. The head office will look after this investor.`}</span>
        </> : <>
          <div className="f-row">
            <div className="field"><label htmlFor="mInv">Investor</label>
              <select className="input" id="mInv" value={inv} onChange={(e) => setInv(e.target.value)}>{view.investors.map((i) => <option key={i.id} value={i.id}>{i.name} · {i.id}</option>)}</select></div>
            <div className="field"><label htmlFor="mAmt2">Number of new IDs (₹10 L each)</label>
              <select className="input" id="mAmt2" value={n} onChange={(e) => setN(+e.target.value)}>{[1, 2, 3, 4, 5].map((k) => <option key={k} value={k}>{k} ID{k > 1 ? "s" : ""} · {inr(k * PACK)}</option>)}</select></div>
          </div>
          <span className="hint">New IDs continue the investor's numbering (-02, -03 …). Only an investor's first ID earns IB income.</span>
        </>}
        <div className="sec"><dl className="kv">
          <dt>IDs created</dt><dd>{ids.join(", ")}</dd>
          <dt>Monthly ROI (3%)</dt><dd className="pos">{inr(n * PACK * ROI)}</dd>
          <dt>Return in 12 months</dt><dd>{inr(n * PACK * ROI * 12)}</dd>
          <dt>IB referral income</dt><dd>{kind === "New" ? (f.ib ? inr(PACK * IBR) + " · one time, on ID 1 only" : "None (direct)") : "None on additional IDs"}</dd>
          <dt>First ROI date</dt><dd>{ds(addM(TODAY, 1))}</dd>
        </dl></div>
        {err && <span className="hint err">{err}</span>}
      </div>
    </Modal>
  );
}

function DocView({ code, kind, close }) {
  const docs = useDocs();
  const { x, d } = docs.build(code, kind);
  return (
    <Modal wide onClose={close} title={kind === "mou" ? "Memorandum of Understanding" : "Investment Agreement (bond paper)"} sub={d.no + " · " + d.sign[1][0] + " · " + inr(x.amount)}
      footer={<><button className="btn" onClick={close}>Close</button><button className="btn primary" onClick={() => docs.download(code, kind)}><Icon name="download" /> Download PDF</button></>}>
      <div className="mb"><DocPaper d={d} /></div>
    </Modal>
  );
}

function EditInvestor({ id, close }) {
  const { invBy, dName, actions, setUi } = useStore();
  const i = invBy(id);
  const [f, setF] = useState({ name: i.name, phone: i.phone, dist: i.dist, city: i.city, email: i.email, bank: i.bank, kyc: i.kyc });
  const [err, setErr] = useState("");
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const submit = () => {
    if (!f.name.trim()) return setErr("Enter the investor's name.");
    if (f.phone.length !== 10) return setErr("Enter a 10-digit mobile number.");
    const e = actions.editInvestor(id, { ...f, name: f.name.trim(), city: f.city.trim() || dName(f.dist), email: f.email.trim() || "—", bank: f.bank.trim() || "To be added" });
    if (e) return setErr(e);
    setUi({ modal: null, drawer: id });
  };
  return (
    <Modal wide asForm onSubmit={submit} onClose={close} title="Edit investor" sub={id + " · changes are saved to the investor's profile"}
      footer={<><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn primary" type="submit">Save changes</button></>}>
      <div className="mb">
        <div className="f-row">
          <div className="field"><label htmlFor="eN">Name</label><input className="input" id="eN" value={f.name} onChange={(e) => set("name")(e.target.value)} /></div>
          <div className="field"><label htmlFor="eP">Mobile (login)</label><Phone id="eP" value={f.phone} onChange={set("phone")} /></div>
        </div>
        <div className="f-row">
          <div className="field"><label htmlFor="eD">District</label><DistrictSelect id="eD" value={f.dist} onChange={set("dist")} /></div>
          <div className="field"><label htmlFor="eC">City / town</label><input className="input" id="eC" value={f.city} onChange={(e) => set("city")(e.target.value)} /></div>
        </div>
        <div className="f-row">
          <div className="field"><label htmlFor="eE">Email</label><input className="input" id="eE" value={f.email} onChange={(e) => set("email")(e.target.value)} /></div>
          <div className="field"><label htmlFor="eB">Bank account for ROI</label><input className="input" id="eB" value={f.bank} onChange={(e) => set("bank")(e.target.value)} /></div>
        </div>
        <div className="field"><label htmlFor="eK">KYC</label><select className="input" id="eK" value={f.kyc} onChange={(e) => set("kyc")(e.target.value)}><option>Verified</option><option>Pending</option></select></div>
        {err && <span className="hint err">{err}</span>}
      </div>
    </Modal>
  );
}

function AddCrm({ close }) {
  const { dist, actions } = useStore();
  const [f, setF] = useState({ dist: dist || "BUR", name: "", phone: "" });
  const [err, setErr] = useState("");
  const submit = () => {
    if (!f.name.trim() || f.phone.length !== 10) return setErr("Enter a name and a 10-digit mobile number.");
    const e = actions.addCrm({ ...f, name: f.name.trim() });
    if (e) return setErr(e);
    close();
  };
  return (
    <Modal asForm onSubmit={submit} onClose={close} title="Add district CRM" sub="The CRM signs in with this mobile number by SMS OTP and sees only their district."
      footer={<><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn primary" type="submit">Create login</button></>}>
      <div className="mb">
        <div className="field"><label htmlFor="crD">District</label><DistrictSelect id="crD" value={f.dist} onChange={(v) => setF((x) => ({ ...x, dist: v }))} markCrm /></div>
        <div className="field"><label htmlFor="crN">Name</label><input className="input" id="crN" value={f.name} onChange={(e) => setF((x) => ({ ...x, name: e.target.value }))} /></div>
        <div className="field"><label htmlFor="crP">Mobile (login)</label><Phone id="crP" value={f.phone} onChange={(v) => setF((x) => ({ ...x, phone: v }))} /></div>
        <span className="hint">The login code is made from the district code, e.g. CRM-MYS-02.</span>
        {err && <span className="hint err">{err}</span>}
      </div>
    </Modal>
  );
}

function AddIb({ close }) {
  const { dist, role, me, dName, actions } = useStore();
  const [f, setF] = useState({ name: "", phone: "", dist: role === "crm" ? me.dist : dist || "BUR", city: "" });
  const [err, setErr] = useState("");
  const submit = () => {
    if (!f.name.trim() || f.phone.length !== 10) return setErr("Enter a name and a 10-digit mobile number.");
    actions.addIb({ ...f, name: f.name.trim(), city: f.city.trim() || dName(f.dist) });
    close();
  };
  return (
    <Modal asForm onSubmit={submit} onClose={close} title="Add IB" sub="IBs have no login. They earn 5% once per investor they introduce."
      footer={<><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn primary" type="submit">Add IB</button></>}>
      <div className="mb">
        <div className="field"><label htmlFor="ibN">Name</label><input className="input" id="ibN" value={f.name} onChange={(e) => setF((x) => ({ ...x, name: e.target.value }))} /></div>
        <div className="field"><label htmlFor="ibP">Mobile</label><Phone id="ibP" value={f.phone} onChange={(v) => setF((x) => ({ ...x, phone: v }))} /></div>
        <div className="field"><label htmlFor="ibD">District</label><DistrictSelect id="ibD" value={f.dist} onChange={(v) => setF((x) => ({ ...x, dist: v }))} /></div>
        <div className="field"><label htmlFor="ibC">City / town</label><input className="input" id="ibC" value={f.city} onChange={(e) => setF((x) => ({ ...x, city: e.target.value }))} /></div>
        {err && <span className="hint err">{err}</span>}
      </div>
    </Modal>
  );
}

function NewAnnouncement({ close }) {
  const { actions } = useStore();
  const [t, setT] = useState(""); const [b, setB] = useState(""); const [err, setErr] = useState("");
  const submit = () => { if (!t.trim() || !b.trim()) return setErr("Enter a title and a message."); actions.addAnnouncement(t.trim(), b.trim()); close(); };
  return (
    <Modal asForm onSubmit={submit} onClose={close} title="New announcement" sub="Shown to every investor."
      footer={<><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn primary" type="submit">Publish</button></>}>
      <div className="mb">
        <div className="field"><label htmlFor="anT">Title</label><input className="input" id="anT" value={t} onChange={(e) => setT(e.target.value)} /></div>
        <div className="field"><label htmlFor="anB">Message</label><textarea className="input" id="anB" value={b} onChange={(e) => setB(e.target.value)} /></div>
        {err && <span className="hint err">{err}</span>}
      </div>
    </Modal>
  );
}

export default function ModalHost() {
  const { ui, setUi } = useStore();
  const M = ui.modal;
  if (!M) return null;
  const close = () => setUi({ modal: null });
  const k = JSON.stringify(M);
  switch (M.type) {
    case "inv": return <RecordInvestment key={k} pre={M.pre} close={close} />;
    case "doc": return <DocView key={k} code={M.code} kind={M.kind} close={close} />;
    case "edit": return <EditInvestor key={k} id={M.id} close={close} />;
    case "crm": return <AddCrm close={close} />;
    case "ib": return <AddIb close={close} />;
    case "ann": return <NewAnnouncement close={close} />;
    default: return null;
  }
}

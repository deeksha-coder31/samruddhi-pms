import { useState } from "react";
import { useStore } from "../../store/Store";
import { PageHead, Badge, Icon, Empty } from "../../components/ui";
import { AgreementsTable, useDocs } from "../../components/Agreements";
import { AnnList } from "../admin/Announcements";
import { schedule, paidOf, ROI, PACK, TODAY } from "../../utils/plan";
import { inr, ds, D, addM } from "../../utils/format";

export function MyIds() {
  const { view, db } = useStore();
  const docs = useDocs();
  return (
    <>
      <PageHead title="My investment IDs" sub="Each ₹10 L ID earns 3% (₹30,000) every month from its own start date" />
      <div className="grid g-1-1">{view.investments.map((x) => {
        const p = paidOf(x, db.released);
        return (
          <div className="card" key={x.code}>
            <div className="card-h"><h3>{x.code}</h3><Badge s={x.kind} /><div className="r">Started {ds(D(x.start))}</div></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              <dl className="kv"><dt>Amount invested</dt><dd>{inr(x.amount)}</dd><dt>Monthly return (3%)</dt><dd className="pos">{inr(x.amount * ROI)}</dd>
                <dt>Payouts received</dt><dd>{p.length} of 12</dd><dt>Total received</dt><dd>{inr(p.length * x.amount * ROI)}</dd><dt>Payout date</dt><dd>{D(x.start).getDate()} of every month</dd></dl>
              <div className="track"><i style={{ width: (p.length / 12) * 100 + "%" }} /></div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn sm" onClick={() => docs.view(x.code, "agr")}><Icon name="doc" /> Agreement</button>
                <button className="btn sm" onClick={() => docs.view(x.code, "mou")}><Icon name="doc" /> MoU</button>
              </div>
            </div>
          </div>
        );
      })}</div>
    </>
  );
}

export function Returns() {
  const { view, db, me, ui, toast } = useStore();
  const q = ui.q.toLowerCase();
  const pays = view.investments.flatMap((x) => schedule(x, db.released))
    .filter((p) => p.status !== "Scheduled" || p.date < addM(TODAY, 2))
    .filter((p) => !q || (p.code + ds(p.date)).toLowerCase().includes(q))
    .sort((a, b) => b.date - a.date);
  const statement = () => {
    const rows = [["Date", "Investment", "Month", "Amount", "Status"], ...pays.map((p) => [ds(p.date), p.code, p.k, p.amount, p.status])];
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "roi-statement-" + me.id + ".csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500); toast("Statement downloaded");
  };
  return (
    <>
      <PageHead title="ROI Released" sub="Every monthly 3% payout on your investments"><button className="btn" onClick={statement}><Icon name="download" /> Statement</button></PageHead>
      <div className="card"><div className="tbl"><table>
        <thead><tr><th>Date</th><th>Investment</th><th>Month</th><th className="n">Amount</th><th>Paid to</th><th>Status</th></tr></thead>
        <tbody>{pays.map((p) => (
          <tr key={p.key}><td>{ds(p.date)}</td><td className="m">{p.code}</td><td>Month {p.k}</td><td className="n">{inr(p.amount)}</td><td>{me.bank}</td><td><Badge s={p.status} /></td></tr>
        ))}{!pays.length && <tr><td colSpan={6}><div className="empty">No payouts match "{ui.q}".</div></td></tr>}</tbody>
      </table></div></div>
    </>
  );
}

export function BuyId() {
  const { view, actions } = useStore();
  const [amt, setAmt] = useState(PACK);
  const [utr, setUtr] = useState("");
  const [note, setNote] = useState("");
  const n = amt / PACK;
  return (
    <>
      <PageHead title="Buy another ID" sub="Each ₹10 Lakh gives you one more investment ID earning 3% (₹30,000) a month, once the Super Admin approves your payment." />
      <div className="grid g-2-1">
        <div className="card"><div className="card-b">
          <form className="mb" style={{ padding: 0 }} noValidate onSubmit={(e) => { e.preventDefault(); actions.requestIds(amt, note, utr); setUtr(""); setNote(""); }}>
            <div className="field"><label htmlFor="rqAmt">How many IDs</label>
              <select className="input" id="rqAmt" value={amt} onChange={(e) => setAmt(+e.target.value)}>
                {[1, 2, 3, 4, 5].map((k) => <option key={k} value={k * PACK}>{k} ID{k > 1 ? "s" : ""} · {inr(k * PACK)}</option>)}
              </select>
              <span className="hint"><span className="pos">Creates {n} new ID{n > 1 ? "s" : ""} and adds {inr(amt * ROI)} to your monthly return.</span></span>
            </div>
            <div className="field"><label htmlFor="rqRef">Payment reference (UTR)</label><input className="input" id="rqRef" value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="e.g. SBIN526301234567" /></div>
            <div className="field"><label htmlFor="rqNote">Note (optional)</label><textarea className="input" id="rqNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything the team should know" /></div>
            <div><button className="btn primary" type="submit">Send request</button></div>
          </form>
        </div></div>
        <div className="card"><div className="card-h"><h3>Your requests</h3></div><div className="card-b list">
          {view.requests.length ? view.requests.map((r) => (
            <div key={r.id}><div className="grow"><b>{inr(r.amount)} · {r.amount / PACK} ID{r.amount / PACK > 1 ? "s" : ""}</b><span>{r.id} · {ds(D(r.on))}</span></div><Badge s={r.status} /></div>
          )) : <Empty>No requests yet.</Empty>}
        </div></div>
      </div>
    </>
  );
}

export function MyAgreements() {
  const { view } = useStore();
  return (
    <>
      <PageHead title="Agreements & MoU" sub="Your bond paper agreement and MoU for each investment. Download them any time." />
      <div className="note info">Each ₹10 L investment ID has its own agreement and MoU. Keep the signed stamp-paper copy safe; this is your digital copy.</div>
      <AgreementsTable rows={view.investments} />
    </>
  );
}

export function Withdraw() {
  const { view, me, actions } = useStore();
  const [code, setCode] = useState(view.investments[0]?.code || "");
  return (
    <>
      <PageHead title="Withdraw" sub="Request to withdraw your principal. Monthly ROI is paid to your bank automatically." />
      <div className="grid g-2-1">
        <div className="card"><div className="card-b">
          <form className="mb" style={{ padding: 0 }} noValidate onSubmit={(e) => { e.preventDefault(); if (code) actions.requestWithdrawal(code); }}>
            <div className="field"><label htmlFor="wdInv">Investment</label>
              <select className="input" id="wdInv" value={code} onChange={(e) => setCode(e.target.value)}>
                {view.investments.map((x) => <option key={x.code} value={x.code}>{x.code} · {inr(x.amount)}</option>)}
              </select></div>
            <div className="field"><label htmlFor="wdTo">Pay to</label><input className="input" id="wdTo" value={me.bank} readOnly /></div>
            <div className="field"><label htmlFor="wdWhy">Reason (optional)</label><textarea className="input" id="wdWhy" /></div>
            <div><button className="btn primary" type="submit">Request withdrawal</button></div>
          </form>
        </div></div>
        <div className="card"><div className="card-h"><h3>Your withdrawals</h3></div><div className="card-b list">
          {view.withdrawals.length ? view.withdrawals.map((w) => (
            <div key={w.id}><div className="grow"><b>{inr(w.amount)} · {w.type}</b><span>{w.id} · {ds(D(w.on))}</span></div><Badge s={w.status} /></div>
          )) : <Empty>No withdrawals yet.</Empty>}
        </div></div>
      </div>
    </>
  );
}

export function Ask() {
  const { view, actions } = useStore();
  const [s, setS] = useState(""); const [m, setM] = useState("");
  return (
    <>
      <PageHead title="Ask a query" sub="We usually reply within one working day" />
      <div className="grid g-2-1">
        <div className="card"><div className="card-b">
          <form className="mb" style={{ padding: 0 }} noValidate onSubmit={(e) => { e.preventDefault(); if (!s.trim() || !m.trim()) return; actions.ask(s.trim(), m.trim()); setS(""); setM(""); }}>
            <div className="field"><label htmlFor="qSub">Subject</label><input className="input" id="qSub" value={s} onChange={(e) => setS(e.target.value)} placeholder="e.g. Change bank account" /></div>
            <div className="field"><label htmlFor="qMsg">Message</label><textarea className="input" id="qMsg" value={m} onChange={(e) => setM(e.target.value)} /></div>
            <div><button className="btn primary" type="submit">Send</button></div>
          </form>
        </div></div>
        <div className="grid" style={{ alignContent: "start" }}>
          {view.queries.map((q) => (
            <div className="card" key={q.id}><div className="card-h"><h3>{q.subject}</h3><Badge s={q.status} /></div>
              <div className="card-b" style={{ display: "grid", gap: 8 }}><p>{q.msg}</p>{q.reply ? <div className="note ok">{q.reply}</div> : <span className="hint">Waiting for a reply</span>}</div></div>
          ))}
          {!view.queries.length && <Empty>No queries yet.</Empty>}
        </div>
      </div>
    </>
  );
}

export function News() {
  return (<><PageHead title="Announcements" sub="News from Samruddhi Siri Infra" /><AnnList /></>);
}

export function Profile() {
  const { me, crmOf, dName } = useStore();
  const c = crmOf(me.dist);
  return (
    <>
      <PageHead title="Profile & Security" sub="Your details and how you sign in" />
      <div className="grid g-1-1">
        <div className="card"><div className="card-h"><h3>My details</h3><Badge s={me.kyc} /></div><div className="card-b"><dl className="kv">
          <dt>Investor ID</dt><dd>{me.id}</dd><dt>Name</dt><dd>{me.name}</dd><dt>Mobile</dt><dd>+91 {me.phone}</dd><dt>Email</dt><dd>{me.email}</dd>
          <dt>City</dt><dd>{me.city}</dd><dt>Bank for ROI</dt><dd>{me.bank}</dd><dt>District</dt><dd>{dName(me.dist)} ({me.dist})</dd>
          <dt>Your CRM</dt><dd>{c ? c.name + " · +91 " + c.phone : "Head office"}</dd><dt>Joined</dt><dd>{ds(D(me.joined))}</dd>
        </dl></div></div>
        <div className="card"><div className="card-h"><h3>Sign-in</h3></div><div className="card-b" style={{ display: "grid", gap: 12 }}>
          <dl className="kv"><dt>Method</dt><dd>Mobile number + SMS OTP</dd><dt>Registered number</dt><dd>+91 {me.phone}</dd><dt>Last sign-in</dt><dd>{ds(TODAY)}</dd></dl>
          <div className="note info">To change your registered mobile number, send a query. For your safety the change is made by the Super Admin after verification.</div>
        </div></div>
      </div>
    </>
  );
}

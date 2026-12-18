import { useEffect } from "react";
import { useStore } from "../store/Store";
import { Badge, Icon, Kpi } from "../components/ui";
import { DocRow } from "../components/Agreements";
import { schedule, ROI, IBR } from "../utils/plan";
import { inr, ds, D, initials } from "../utils/format";

export default function InvestorDrawer() {
  const { ui, setUi, invBy, ibBy, crmOf, dName, db } = useStore();
  const close = () => setUi({ drawer: null });
  useEffect(() => {
    if (!ui.drawer) return;
    const k = (e) => e.key === "Escape" && !ui.modal && close();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  });
  if (!ui.drawer) return null;
  const i = invBy(ui.drawer);
  if (!i) return null;
  const xs = db.investments.filter((x) => x.inv === i.id);
  const tot = xs.reduce((s, x) => s + x.amount, 0);
  const pays = xs.flatMap((x) => schedule(x, db.released)).filter((p) => p.status !== "Scheduled").sort((a, b) => b.date - a.date);
  const c = crmOf(i.dist);
  return (
    <>
      <div className="scrim" onClick={close} />
      <aside className="drawer" role="dialog" aria-label={i.name}>
        <div className="dh">
          <div className="avatar">{initials(i.name)}</div>
          <div><h3>{i.name}</h3><span className="muted" style={{ fontSize: 12.5 }}>{i.id} · +91 {i.phone}</span></div>
          <button className="x" onClick={close} aria-label="Close">×</button>
        </div>
        <div className="db">
          <div className="kpis">
            <Kpi l="Invested" v={inr(tot)} s={xs.length + " ID" + (xs.length > 1 ? "s" : "")} />
            <Kpi l="ROI / month" v={inr(tot * ROI)} s="3% fixed" cls="up" />
          </div>
          <div className="sec"><h4>Details</h4><dl className="kv">
            <dt>District</dt><dd>{i.dist} · {dName(i.dist)}</dd><dt>City</dt><dd>{i.city}</dd><dt>District CRM</dt><dd>{c ? c.name + " · " + c.id : "Head office"}</dd>
            <dt>Email</dt><dd>{i.email}</dd><dt>Bank</dt><dd>{i.bank}</dd><dt>KYC</dt><dd><Badge s={i.kyc} /></dd><dt>Joined</dt><dd>{ds(D(i.joined))}</dd>
          </dl></div>
          <div className="sec"><h4>Investment IDs</h4>{xs.map((x) => (
            <dl className="kv idrow" key={x.code}>
              <dt>{x.code} · {x.kind}</dt><dd>{inr(x.amount)}</dd><dt>Started</dt><dd>{ds(D(x.start))}</dd>
              <dt>Introduced by</dt><dd>{x.ib ? ibBy(x.ib).name + " · " + inr(x.amount * IBR) + " one time (" + (x.bonus || "").toLowerCase() + ")" : x.kind === "Additional ID" ? "Additional ID · no IB income" : "Direct"}</dd>
            </dl>
          ))}</div>
          <div className="sec"><h4>Agreements</h4>{xs.map((x) => <DocRow key={x.code} x={x} />)}</div>
          <div className="sec"><h4>ROI payouts</h4><div className="tbl"><table>
            <thead><tr><th>Date</th><th>Inv.</th><th className="n">Amount</th><th>Status</th></tr></thead>
            <tbody>{pays.map((p) => <tr key={p.key}><td>{ds(p.date)}</td><td className="m">{p.code}</td><td className="n">{inr(p.amount)}</td><td><Badge s={p.status} /></td></tr>)}</tbody>
          </table></div></div>
        </div>
        <div className="df">
          <button className="btn" onClick={close}>Close</button>
          <button className="btn" onClick={() => setUi({ modal: { type: "edit", id: i.id }, drawer: null })}>Edit details</button>
          <button className="btn primary" onClick={() => setUi({ modal: { type: "inv", pre: i.id }, drawer: null })}><Icon name="plus" /> Add ID</button>
        </div>
      </aside>
    </>
  );
}

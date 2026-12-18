import { useState } from "react";
import { useStore } from "../../store/Store";
import { PageHead, Badge, Icon } from "../../components/ui";
import { allPay, paidOf, ROI, TODAY } from "../../utils/plan";
import { inr, ds, D } from "../../utils/format";

function exportCsv(rows, name) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function Investors() {
  const { view, db, ui, setUi, ibBy, invBy, dName, actions, role, toast } = useStore();
  const [tab, setTab] = useState("investors");
  const [filter, setFilter] = useState("All");
  const { investors, investments } = view;
  const pays = allPay(investments, db.released);
  const due = pays.filter((p) => p.status === "Due");
  const q = ui.q.toLowerCase();
  const rows = investors
    .filter((i) => !q || (i.name + i.phone + i.id + i.city).toLowerCase().includes(q))
    .filter((i) => filter === "All" || i.kyc === filter);
  const monthName = TODAY.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const doExport = () => {
    exportCsv([["Investor ID", "Name", "Mobile", "District", "City", "IDs", "Invested", "ROI / month", "KYC"],
      ...investors.map((i) => { const xs = investments.filter((x) => x.inv === i.id); const a = xs.reduce((s, x) => s + x.amount, 0); return [i.id, i.name, i.phone, dName(i.dist), i.city, xs.length, a, a * ROI, i.kyc]; })],
      "investors.csv");
    toast("Exported", "investors.csv");
  };

  return (
    <>
      <PageHead title="Investors" sub="Everyone who receives the 3% monthly return">
        <button className="btn" onClick={doExport}><Icon name="download" /> Export</button>
        <button className="btn primary" onClick={() => setUi({ modal: { type: "inv" } })}><Icon name="plus" /> Record investment</button>
      </PageHead>
      <div className="tabs">
        {[["investors", "Investors"], ["investments", "Investments"], ["payouts", "Payouts", due.length]].map(([k, l, c]) => (
          <button key={k} className={"tab " + (tab === k ? "on" : "")} onClick={() => setTab(k)}>{l}{c ? <span className="c">{c}</span> : null}</button>
        ))}
      </div>

      {tab === "investors" && (
        <div className="card">
          <div className="toolbar">
            <div className="search"><Icon name="search" /><input placeholder="Search name, phone or ID" value={ui.q} onChange={(e) => setUi({ q: e.target.value })} /></div>
            <div className="chips">{["All", "Verified", "Pending"].map((c) => (
              <button key={c} className={"chip " + (filter === c ? "on" : "")} onClick={() => setFilter(c)}>{c === "All" ? "All" : "KYC " + c.toLowerCase()}</button>
            ))}</div>
            <span className="muted" style={{ marginLeft: "auto", fontSize: 12.5 }}>{rows.length} investors</span>
          </div>
          <div className="tbl"><table>
            <thead><tr><th>Investor</th><th>Mobile</th><th>District</th><th className="n">IDs</th><th className="n">Invested</th><th className="n">ROI / month</th><th>Referred by</th><th>KYC</th></tr></thead>
            <tbody>{rows.length ? rows.map((i) => {
              const xs = investments.filter((x) => x.inv === i.id); const a = xs.reduce((s, x) => s + x.amount, 0); const ib = xs.find((x) => x.ib);
              return (
                <tr key={i.id} className="click" onClick={() => setUi({ drawer: i.id })}>
                  <td><b>{i.name}</b><span className="sub">{i.id}</span></td><td className="num">+91 {i.phone}</td>
                  <td>{i.city}<span className="sub">{i.dist} · {dName(i.dist)}</span></td><td className="n">{xs.length}</td>
                  <td className="n">{inr(a)}</td><td className="n pos">{inr(a * ROI)}</td>
                  <td>{ib ? ibBy(ib.ib).name : <span className="muted">Direct</span>}</td><td><Badge s={i.kyc} /></td>
                </tr>
              );
            }) : <tr><td colSpan={8}><div className="empty">No investors match "{ui.q}".</div></td></tr>}</tbody>
          </table></div>
        </div>
      )}

      {tab === "investments" && (
        <div className="card"><div className="tbl"><table>
          <thead><tr><th>Investment ID</th><th>Investor</th><th>ID type</th><th className="n">Amount</th><th className="n">ROI 3% / month</th><th>Start</th><th>Months paid</th><th className="n">ROI released</th><th>IB</th><th>Status</th></tr></thead>
          <tbody>{investments.map((x) => {
            const p = paidOf(x, db.released);
            return (
              <tr key={x.code} className="click" onClick={() => setUi({ drawer: x.inv })}>
                <td className="m">{x.code}</td><td><b>{invBy(x.inv).name}</b></td><td><Badge s={x.kind} /></td><td className="n">{inr(x.amount)}</td>
                <td className="n pos">{inr(x.amount * ROI)}</td><td>{ds(D(x.start))}</td><td className="num">{p.length} / 12</td>
                <td className="n">{inr(p.reduce((s, y) => s + y.amount, 0))}</td>
                <td>{x.ib ? ibBy(x.ib).name : <span className="muted">{x.kind === "Additional ID" ? "—" : "Direct"}</span>}</td><td><Badge s="Active" /></td>
              </tr>
            );
          })}</tbody>
        </table></div></div>
      )}

      {tab === "payouts" && (
        <div className="card">
          <div className="card-h"><h3>{monthName} · monthly ROI</h3>
            <div className="r">Total due <b className="num" style={{ color: "var(--fg)" }}>{inr(due.reduce((s, p) => s + p.amount, 0))}</b>
              {due.length > 0 && role === "admin" && <button className="btn sm primary" onClick={actions.releaseAll}><Icon name="check" /> Release all</button>}
            </div>
          </div>
          <div className="tbl"><table>
            <thead><tr><th>Investor</th><th>Investment</th><th>Month</th><th>Due date</th><th className="n">Amount (3%)</th><th>Bank</th><th>Status</th><th /></tr></thead>
            <tbody>{pays.filter((p) => p.date.getMonth() === TODAY.getMonth() && p.date.getFullYear() === TODAY.getFullYear()).sort((a, b) => a.date - b.date).map((p) => {
              const i = invBy(p.inv);
              return (
                <tr key={p.key}>
                  <td><b>{i.name}</b><span className="sub">+91 {i.phone}</span></td><td className="m">{p.code}</td><td>Month {p.k}</td><td>{ds(p.date)}</td>
                  <td className="n">{inr(p.amount)}</td><td>{i.bank}</td><td><Badge s={p.status} /></td>
                  <td>{p.status === "Due" && role === "admin" && <button className="btn sm" onClick={() => actions.release(p.key)}>Release</button>}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
        </div>
      )}
    </>
  );
}

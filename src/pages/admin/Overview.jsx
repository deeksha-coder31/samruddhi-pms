import { useStore } from "../../store/Store";
import { PageHead, Icon } from "../../components/ui";
import { BarChart, KarnatakaMap } from "../../components/charts";
import { allPay, monthsSeries, ROI, IBR, TODAY } from "../../utils/plan";
import { inr, lakh, ds, D } from "../../utils/format";

export default function Overview({ go }) {
  const { view, db, role, dist, me, invBy, dName, actions, setUi } = useStore();
  const { investments, investors, requests, withdrawals, queries } = view;
  const tot = investments.reduce((s, x) => s + x.amount, 0);
  const pays = allPay(investments, db.released);
  const paid = pays.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);
  const due = pays.filter((p) => p.status === "Due");
  const ibPaid = investments.filter((x) => x.ib && x.bonus === "Paid").reduce((s, x) => s + x.amount * IBR, 0);
  const ibPend = investments.filter((x) => x.ib && x.bonus === "Pending");
  const byDist = {};
  investments.forEach((x) => { const c = dName(invBy(x.inv).dist); byDist[c] = (byDist[c] || 0) + x.amount; });
  const cmax = Math.max(1, ...Object.values(byDist));
  const mapVals = {};
  db.investments.forEach((x) => { const i = invBy(x.inv); if (i) mapVals[i.dist] = (mapVals[i.dist] || 0) + x.amount; });
  const pend = [
    [requests.filter((r) => r.status === "Pending").length, "Investment requests to approve", "requests"],
    [due.length, "Monthly ROI payouts due this month", "investors"],
    [ibPend.length, "IB referral income to pay", "ibs"],
    [withdrawals.filter((w) => w.status === "Pending").length, "Withdrawal requests", "withdrawals"],
    [queries.filter((q) => q.status === "Open").length, "Open queries", "queries"],
  ].filter((p) => p[0]);

  return (
    <>
      <PageHead title="Overview" sub={(dist ? dName(dist) + " district" : "All 31 districts") + " · as of " + ds(TODAY)}>
        <button className="btn act" onClick={() => go("requests")}><Icon name="inbox" /> Requests</button>
        <button className="btn primary" onClick={() => setUi({ modal: { type: "inv" } })}><Icon name="plus" /> Record investment</button>
      </PageHead>

      <div className="statement">
        <div className="s-l">
          <div><div className="lbl">Total invested{dist ? " in " + dName(dist) : " across Karnataka"}</div><div className="big num">{inr(tot)}</div></div>
          <div className="mini">
            <div><b className="num">{inr(tot * ROI)}</b><span>ROI payable every month</span></div>
            <div><b className="num">{new Set(investments.map((x) => x.inv)).size}</b><span>investors in {new Set(investors.map((i) => i.dist)).size} districts</span></div>
            <div><b className="num" style={{ color: "var(--amber)" }}>{inr(due.reduce((s, p) => s + p.amount, 0))}</b><span>ROI still to release this month</span></div>
            <div><b className="num">{inr(paid)}</b><span>ROI released so far</span></div>
            <div><b className="num">{inr(ibPaid)}</b><span>IB referral income paid{ibPend.length ? ", " + ibPend.length + " pending" : ""}</span></div>
            <div><b className="num">{investments.length}</b><span>investment IDs of ₹10 L each</span></div>
          </div>
          <div className="rules">₹10 L per investment ID; ₹20 L creates two IDs. 3% ROI every month on each ID. IBs earn 5% once, on the investor's first ID only.</div>
        </div>
        <div className="s-r">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <b style={{ font: "700 15px var(--display)" }}>Where the money is</b>
            <span className="muted" style={{ fontSize: 12.5 }}>{role === "admin" ? "Tap a district to open it" : "Your district is outlined"}</span>
          </div>
          <KarnatakaMap vals={mapVals} dName={dName} me={role === "crm" ? me.dist : dist}
            onPick={role === "admin" ? (c) => { actions.setDist(c); window.scrollTo(0, 0); } : undefined} />
          <div className="mapcap">Less<i />More invested</div>
        </div>
      </div>

      <div className="grid g-2-1">
        <div className="card"><div className="card-h"><h3>ROI released per month</h3><div className="r">Last 8 months</div></div><div className="card-b"><BarChart data={monthsSeries(pays)} /></div></div>
        <div className="card"><div className="card-h"><h3>Pending actions</h3></div>
          <div className="card-b list">
            {pend.length ? pend.map((p) => (
              <div key={p[2]} style={{ cursor: "pointer" }} onClick={() => go(p[2])}>
                <span className="badge b-amber" style={{ minWidth: 40, justifyContent: "center" }}>{p[0]}</span>
                <div className="grow"><b>{p[1]}</b></div><Icon name="chev" />
              </div>
            )) : <div className="empty">All caught up.</div>}
          </div>
        </div>
      </div>

      <div className="grid g-1-1">
        <div className="card"><div className="card-h"><h3>Invested by district</h3></div>
          <div className="card-b rate-rows">
            {Object.entries(byDist).sort((a, b) => b[1] - a[1]).map(([c, v]) => (
              <div key={c}><span>{c}</span><div className="hbar"><div style={{ width: (v / cmax) * 100 + "%" }} /></div><b className="num">{lakh(v)}</b></div>
            ))}
            {!investments.length && <div className="empty">No investments in this district yet.</div>}
          </div>
        </div>
        <div className="card"><div className="card-h"><h3>Recent investments</h3><div className="r"><button className="btn sm ghost" onClick={() => go("investors")}>View all</button></div></div>
          <div className="tbl"><table><thead><tr><th>Investor</th><th className="n">Amount</th><th className="n">ROI / month</th><th>Start</th></tr></thead><tbody>
            {investments.slice().sort((a, b) => b.start.localeCompare(a.start)).slice(0, 5).map((x) => (
              <tr key={x.code} className="click" onClick={() => setUi({ drawer: x.inv })}>
                <td><b>{invBy(x.inv).name}</b><span className="sub">{x.code}</span></td><td className="n">{inr(x.amount)}</td><td className="n pos">{inr(x.amount * ROI)}</td><td>{ds(D(x.start))}</td>
              </tr>
            ))}
          </tbody></table></div>
        </div>
      </div>
    </>
  );
}

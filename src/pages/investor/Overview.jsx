import { useStore } from "../../store/Store";
import { PageHead, Icon } from "../../components/ui";
import { BarChart } from "../../components/charts";
import { schedule, paidOf, monthsSeries, ROI, TODAY } from "../../utils/plan";
import { inr, ds, D } from "../../utils/format";

export default function Overview({ go }) {
  const { view, db, me, dName } = useStore();
  const xs = view.investments;
  const tot = xs.reduce((s, x) => s + x.amount, 0);
  const pays = xs.flatMap((x) => schedule(x, db.released));
  const paid = pays.filter((p) => p.status === "Paid");
  const next = pays.filter((p) => p.status !== "Paid").sort((a, b) => a.date - b.date)[0];
  const months = 12 * xs.length;
  const first = xs.find((x) => x.kind === "First ID") || xs[0];
  const pk = first ? paidOf(first, db.released).length : 0;
  const got = paid.reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <PageHead title={"Hello, " + me.name.split(" ")[0]} sub={"Investor ID " + me.id + " · " + ds(TODAY)}>
        <button className="btn primary" onClick={() => go("request")}><Icon name="plus" /> Buy another ID</button>
      </PageHead>

      <div className="passbook">
        <div>
          <div className="pb-name">{me.name} · {me.id} · {dName(me.dist)}</div>
          <div className="pb-big num">{inr(tot)}</div>
          <div className="pb-sub">across {xs.length} investment {xs.length > 1 ? "IDs" : "ID"} since {ds(D(me.joined))}</div>
          <div className="pb-meta" style={{ marginTop: 22 }}>
            <div><b className="num">{inr(got)}</b>received so far</div>
            <div><b>{next ? ds(next.date) : "—"}</b>next payout</div>
          </div>
        </div>
        <div className="pb-r">
          <div><div className="pb-name">You earn every month</div><div className="pb-roi num">{inr(tot * ROI)}</div></div>
          {first && <div>
            <div className="pb-name" style={{ marginBottom: 8 }}>{first.code}: {pk} of 12 payouts received</div>
            <div className="dots">{Array.from({ length: 12 }, (_, k) => <i key={k} className={k < pk ? "p" : k === pk ? "n" : ""} title={"Month " + (k + 1)} />)}</div>
          </div>}
        </div>
      </div>

      <div className="grid g-2-1">
        <div className="card"><div className="card-h"><h3>Your ROI released</h3><div className="r">Last 8 months</div></div><div className="card-b"><BarChart data={monthsSeries(pays)} gold /></div></div>
        <div className="card"><div className="card-h"><h3>First 12 months</h3></div>
          <div className="card-b" style={{ display: "grid", gap: 12 }}>
            <div className="roi-big num">{inr(got)}</div>
            <span className="muted" style={{ marginTop: -8 }}>of {inr(tot * ROI * 12)} expected in the first 12 months</span>
            <div className="track"><i style={{ width: (months ? (paid.length / months) * 100 : 0) + "%" }} /></div>
            <dl className="kv"><dt>Payouts received</dt><dd>{paid.length} of {months}</dd><dt>Paid to</dt><dd>{me.bank}</dd><dt>Rate</dt><dd>3% monthly</dd></dl>
          </div>
        </div>
      </div>

      <div className="grid g-1-1">
        <div className="card"><div className="card-h"><h3>My investment IDs</h3></div><div className="tbl"><table>
          <thead><tr><th>Investment</th><th className="n">Amount</th><th className="n">ROI / month</th><th>Start</th><th>Received</th></tr></thead>
          <tbody>{xs.map((x) => (
            <tr key={x.code}><td className="m">{x.code}<span className="sub">{x.kind}</span></td><td className="n">{inr(x.amount)}</td><td className="n pos">{inr(x.amount * ROI)}</td><td>{ds(D(x.start))}</td><td className="num">{paidOf(x, db.released).length} months</td></tr>
          ))}</tbody>
        </table></div></div>
        <div className="card"><div className="card-h"><h3>Latest announcements</h3><div className="r"><button className="btn sm ghost" onClick={() => go("news")}>View all</button></div></div>
          <div className="card-b list">{db.announcements.slice(0, 3).map((a, i) => (
            <div key={i}><span className="dot unread" /><div className="grow"><b>{a.t}</b><span>{ds(D(a.on))}</span></div></div>
          ))}</div>
        </div>
      </div>
    </>
  );
}

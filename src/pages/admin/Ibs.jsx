import { useStore } from "../../store/Store";
import { PageHead, Badge, Kpi, Icon } from "../../components/ui";
import { IBR } from "../../utils/plan";
import { inr, ds, D } from "../../utils/format";

export default function Ibs() {
  const { view, ibBy, invBy, dName, actions, role, setUi } = useStore();
  const rows = view.investments.filter((x) => x.ib);
  const paid = rows.filter((x) => x.bonus === "Paid").reduce((s, x) => s + x.amount * IBR, 0);
  const pend = rows.filter((x) => x.bonus === "Pending");
  return (
    <>
      <PageHead title="IB referrals" sub="IBs earn 5% once, on the first ID of the investor they introduce">
        <button className="btn" onClick={() => setUi({ modal: { type: "ib" } })}><Icon name="plus" /> Add IB</button>
      </PageHead>
      <div className="note"><b>One time only.</b> The IB is paid 5% of the investor's first ₹10 L ID (₹50,000), once. Later IDs do not earn IB income. No monthly bonus, and IBs do not get a login or dashboard.</div>
      <div className="kpis">
        <Kpi l="IBs" v={view.ibs.length} s="Registered" />
        <Kpi l="Investors introduced" v={rows.length} s="Through IBs" />
        <Kpi l="Referral income paid" v={inr(paid)} s="One time" cls="up" />
        <Kpi l="To be paid" v={inr(pend.reduce((s, x) => s + x.amount * IBR, 0))} s={pend.length + " pending"} cls="warn" />
      </div>
      <div className="grid g-1-1">
        <div className="card"><div className="card-h"><h3>IBs</h3></div><div className="tbl"><table>
          <thead><tr><th>IB</th><th>Mobile</th><th>Investors</th><th className="n">Total earned</th></tr></thead>
          <tbody>{view.ibs.map((b) => { const xs = rows.filter((x) => x.ib === b.id); return (
            <tr key={b.id}><td><b>{b.name}</b><span className="sub">{b.id} · {dName(b.dist)}</span></td><td className="num">+91 {b.phone}</td><td className="num">{xs.length}</td>
              <td className="n">{inr(xs.filter((x) => x.bonus === "Paid").reduce((s, x) => s + x.amount * IBR, 0))}</td></tr>
          ); })}
          {!view.ibs.length && <tr><td colSpan={4}><div className="empty">No IBs in this district yet.</div></td></tr>}</tbody>
        </table></div></div>
        <div className="card"><div className="card-h"><h3>Referral income ledger</h3></div><div className="tbl"><table>
          <thead><tr><th>IB</th><th>Investor</th><th className="n">First ID</th><th className="n">5% one time</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map((x) => (
            <tr key={x.code}><td><b>{ibBy(x.ib).name}</b></td><td>{invBy(x.inv).name}<span className="sub">{ds(D(x.start))}</span></td>
              <td className="n">{inr(x.amount)}</td><td className="n">{inr(x.amount * IBR)}</td>
              <td><Badge s={x.bonus} />{x.bonusOn && <span className="sub">{ds(D(x.bonusOn))}</span>}</td>
              <td>{x.bonus === "Pending" && role === "admin" && <button className="btn sm primary" onClick={() => actions.payBonus(x.code)}>Mark paid</button>}</td></tr>
          ))}
          {!rows.length && <tr><td colSpan={6}><div className="empty">No referrals yet.</div></td></tr>}</tbody>
        </table></div></div>
      </div>
    </>
  );
}

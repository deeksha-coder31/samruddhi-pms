import { useStore } from "../../store/Store";
import { PageHead, Kpi, Icon } from "../../components/ui";
import { ROI } from "../../utils/plan";
import { inr } from "../../utils/format";

export default function Districts({ go }) {
  const { db, crmOf, actions, setUi } = useStore();
  const rows = db.districts.map(({ code: c, name: n }) => {
    const iv = db.investors.filter((i) => i.dist === c);
    const ids = new Set(iv.map((i) => i.id));
    const a = db.investments.filter((x) => ids.has(x.inv)).reduce((s, x) => s + x.amount, 0);
    return { c, n, crm: crmOf(c), ib: db.ibs.filter((b) => b.dist === c).length, inv: iv.length, a };
  });
  return (
    <>
      <PageHead title="Districts & CRMs" sub="Karnataka's 31 districts. Each district has its own CRM login and IB codes; codes carry the district code.">
        <button className="btn primary act" onClick={() => setUi({ modal: { type: "crm" } })}><Icon name="plus" /> Add district CRM</button>
      </PageHead>
      <div className="kpis">
        <Kpi l="Districts" v={31} s="Karnataka" hl />
        <Kpi l="Districts with investors" v={rows.filter((x) => x.inv).length} s="of 31" />
        <Kpi l="CRM logins" v={db.crms.length} s={rows.filter((x) => x.crm).length + " districts covered"} />
        <Kpi l="IBs" v={db.ibs.length} s="Across districts" />
      </div>
      <div className="card"><div className="tbl"><table>
        <thead><tr><th>Code</th><th>District</th><th>CRM (login)</th><th className="n">IBs</th><th className="n">Investors</th><th className="n">Invested</th><th className="n">ROI / month</th><th /></tr></thead>
        <tbody>{rows.map((x) => (
          <tr key={x.c} className="click" onClick={() => { actions.setDist(x.c); go("overview"); }}>
            <td><span className="badge b-blue mono">{x.c}</span></td><td><b>{x.n}</b></td>
            <td>{x.crm ? <>{x.crm.name}<span className="sub">{x.crm.id} · +91 {x.crm.phone}</span></> : <span className="muted">Not assigned</span>}</td>
            <td className="n">{x.ib || "—"}</td><td className="n">{x.inv || "—"}</td><td className="n">{x.a ? inr(x.a) : "—"}</td>
            <td className={"n " + (x.a ? "pos" : "")}>{x.a ? inr(x.a * ROI) : "—"}</td><td><Icon name="chev" /></td>
          </tr>
        ))}</tbody>
      </table></div></div>
    </>
  );
}

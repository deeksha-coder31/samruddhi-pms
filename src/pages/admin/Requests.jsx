import { useStore } from "../../store/Store";
import { PageHead, Badge } from "../../components/ui";
import { PACK, ROI, IBR } from "../../utils/plan";
import { inr, ds, D } from "../../utils/format";

export default function Requests() {
  const { view, ibBy, dName, actions, role } = useStore();
  return (
    <>
      <PageHead title="Investment requests" sub="Each ₹10 L becomes one investment ID; ₹20 L creates two. Approving creates the IDs and starts 3% monthly ROI on each. IB income (5%, one time) applies to the investor's first ID only." />
      <div className="card"><div className="tbl"><table>
        <thead><tr><th>Request</th><th>Name</th><th>Mobile</th><th>Type</th><th className="n">Amount</th><th className="n">IDs</th><th className="n">ROI / month</th><th>IB</th><th className="n">IB income (one time)</th><th>Received</th><th>Status</th><th /></tr></thead>
        <tbody>{view.requests.length ? view.requests.map((r) => (
          <tr key={r.id}>
            <td className="m">{r.id}</td><td><b>{r.name}</b><span className="sub">{r.dist} · {dName(r.dist)}{r.existing ? " · existing investor" : ""}</span></td>
            <td className="num">+91 {r.phone}</td><td><Badge s={r.kind} /></td><td className="n">{inr(r.amount)}</td><td className="n">{r.amount / PACK}</td>
            <td className="n pos">{inr(r.amount * ROI)}</td><td>{r.ib ? ibBy(r.ib).name : <span className="muted">Direct</span>}</td>
            <td className="n">{r.ib && !r.existing ? inr(PACK * IBR) : "—"}</td><td>{ds(D(r.on))}</td><td><Badge s={r.status} /></td>
            <td><div style={{ display: "flex", gap: 6 }}>{r.status === "Pending" && role === "admin" && <>
              <button className="btn sm primary" onClick={() => actions.approve(r.id)}>Approve</button>
              <button className="btn sm danger" onClick={() => actions.reject(r.id)}>Reject</button></>}
              {r.status === "Pending" && role === "crm" && <span className="muted" style={{ fontSize: 12.5 }}>Waiting for Super Admin</span>}
            </div></td>
          </tr>
        )) : <tr><td colSpan={12}><div className="empty">No requests.</div></td></tr>}</tbody>
      </table></div></div>
    </>
  );
}

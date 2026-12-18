import { useStore } from "../../store/Store";
import { PageHead, Badge } from "../../components/ui";
import { inr, ds, D } from "../../utils/format";

export default function Withdrawals() {
  const { view, invBy, actions, role } = useStore();
  return (
    <>
      <PageHead title="Withdrawals" sub="Requests from investors" />
      <div className="card"><div className="tbl"><table>
        <thead><tr><th>Request</th><th>Investor</th><th>Type</th><th className="n">Amount</th><th>To</th><th>Requested</th><th>Status</th><th /></tr></thead>
        <tbody>{view.withdrawals.length ? view.withdrawals.map((w) => (
          <tr key={w.id}><td className="m">{w.id}</td><td><b>{invBy(w.inv).name}</b></td><td>{w.type}</td><td className="n">{inr(w.amount)}</td><td>{w.to}</td><td>{ds(D(w.on))}</td><td><Badge s={w.status} /></td>
            <td><div style={{ display: "flex", gap: 6 }}>{w.status === "Pending" && role === "admin" && <>
              <button className="btn sm primary" onClick={() => actions.setWithdrawal(w.id, "Approved")}>Approve</button>
              <button className="btn sm danger" onClick={() => actions.setWithdrawal(w.id, "Rejected")}>Reject</button></>}</div></td></tr>
        )) : <tr><td colSpan={8}><div className="empty">No withdrawal requests.</div></td></tr>}</tbody>
      </table></div></div>
    </>
  );
}

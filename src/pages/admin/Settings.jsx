import { useStore } from "../../store/Store";
import { PageHead } from "../../components/ui";

export default function Settings() {
  const { db, dName } = useStore();
  const S = db.settings;
  const admin = db.staff[0];
  return (
    <>
      <PageHead title="Settings" sub="Plan rules and login" />
      <div className="grid g-1-1">
        <div className="card"><div className="card-h"><h3>Plan rules</h3><span className="badge b-gold">Fixed</span></div><div className="card-b"><dl className="kv">
          <dt>Return on investment</dt><dd>3% every month</dd><dt>IB referral income</dt><dd>5% of the first ID (₹50,000), one time</dd>
          <dt>IB monthly bonus</dt><dd>None</dd><dt>IB dashboard</dt><dd>No</dd><dt>Investment ID</dt><dd>₹10,00,000 each</dd>
          <dt>₹20 L, ₹30 L …</dt><dd>2, 3 … separate IDs</dd><dt>IB income on later IDs</dt><dd>None</dd><dt>ROI paid on</dt><dd>Same date as the investment, every month</dd>
        </dl></div></div>
        <div className="card"><div className="card-h"><h3>Login &amp; SMS</h3></div><div className="card-b"><dl className="kv">
          <dt>Login method</dt><dd>Mobile number + SMS OTP</dd><dt>OTP length</dt><dd>6 digits</dd><dt>OTP valid for</dt><dd>5 minutes</dd><dt>Resend after</dt><dd>30 seconds</dd>
          <dt>SMS provider</dt><dd>{S.smsProvider}</dd><dt>Sender ID</dt><dd>{S.smsSender}</dd><dt>Logins</dt><dd>Super Admin, District CRM (31 districts), Investor</dd>
        </dl></div></div>
        <div className="card"><div className="card-h"><h3>Company</h3></div><div className="card-b"><dl className="kv">
          <dt>Name</dt><dd>{S.company}</dd><dt>Head office</dt><dd>Bengaluru, Karnataka</dd><dt>Support</dt><dd>{S.supportPhone}</dd><dt>Hosting</dt><dd>Vercel</dd>
        </dl></div></div>
        <div className="card"><div className="card-h"><h3>Staff logins</h3><div className="r">{db.crms.length + 1} logins</div></div><div className="tbl"><table>
          <thead><tr><th>Name</th><th>Role</th><th>District</th><th>Mobile</th></tr></thead>
          <tbody>
            <tr><td><b>{admin.name}</b></td><td>Super Admin</td><td>All</td><td className="num">+91 {admin.phone}</td></tr>
            {db.crms.map((c) => <tr key={c.id}><td><b>{c.name}</b><span className="sub">{c.id}</span></td><td>District CRM</td><td>{dName(c.dist)}</td><td className="num">+91 {c.phone}</td></tr>)}
          </tbody>
        </table></div></div>
      </div>
    </>
  );
}

import { Badge, Icon } from "./ui";
import { useStore } from "../store/Store";
import { inr, ds, D } from "../utils/format";
import { docData, downloadPdf } from "../utils/documents";

export function useDocs() {
  const { invBy, ibBy, crmOf, dName, setUi, db } = useStore();
  const build = (code, kind) => {
    const x = db.investments.find((y) => y.code === code);
    const investor = invBy(x.inv);
    return { x, d: docData(x, kind, { investor, ib: x.ib ? ibBy(x.ib) : null, crm: crmOf(investor.dist), distName: dName(investor.dist) }) };
  };
  return {
    view: (code, kind) => setUi({ modal: { type: "doc", code, kind } }),
    download: (code, kind) => { const { d } = build(code, kind); downloadPdf(d, (kind === "mou" ? "MoU-" : "Agreement-") + code + ".pdf"); },
    build,
  };
}

export function AgreementsTable({ rows, admin }) {
  const { invBy } = useStore();
  const docs = useDocs();
  return (
    <div className="card">
      <div className="tbl">
        <table>
          <thead><tr><th>Investment ID</th>{admin && <><th>Investor</th><th>District</th></>}<th>Type</th><th className="n">Amount</th><th>Date</th><th>Agreement (bond paper)</th><th>MoU</th></tr></thead>
          <tbody>
            {rows.length ? rows.map((x) => {
              const i = invBy(x.inv);
              return (
                <tr key={x.code}>
                  <td className="m">{x.code}</td>
                  {admin && <><td><b>{i.name}</b><span className="sub">{i.id}</span></td><td>{i.dist}</td></>}
                  <td><Badge s={x.kind} /></td>
                  <td className="n">{inr(x.amount)}</td>
                  <td>{ds(D(x.start))}</td>
                  {["agr", "mou"].map((k) => (
                    <td key={k}><div style={{ display: "flex", gap: 6 }}>
                      <button className="btn sm" onClick={() => docs.view(x.code, k)}>View</button>
                      <button className="btn sm" onClick={() => docs.download(x.code, k)}><Icon name="download" /> PDF</button>
                    </div></td>
                  ))}
                </tr>
              );
            }) : <tr><td colSpan={8}><div className="empty">No investments yet.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DocRow({ x }) {
  const docs = useDocs();
  return (
    <div className="docrow">
      <Icon name="doc" />
      <div style={{ flex: 1, minWidth: 160 }}><b style={{ fontWeight: 500 }}>{x.code}</b> <span className="muted" style={{ fontSize: 12 }}>{x.kind} · {inr(x.amount)}</span></div>
      <button className="btn sm" onClick={() => docs.view(x.code, "agr")}>Agreement</button>
      <button className="btn sm" onClick={() => docs.view(x.code, "mou")}>MoU</button>
    </div>
  );
}

export function DocPaper({ d }) {
  return (
    <div className="paper">
      {d.stamp && <div className="stamp">{d.stamp}</div>}
      <div style={{ textAlign: "center" }}><div className="paper-h">{d.head}</div><div className="paper-no">No. {d.no}</div></div>
      {d.parties.map((t, k) => <p key={k}>{t}</p>)}
      <p>The parties agree as follows:</p>
      <ol>{d.terms.map((t, k) => <li key={k}>{t}</li>)}</ol>
      <div className="signs">{d.sign.map((z) => <div key={z[0]}><b>{z[0]}</b><br /><span>{z[1]}</span></div>)}</div>
      <div className="paper-fine">Sample format. Final wording to be approved by the company's legal advisor.</div>
    </div>
  );
}

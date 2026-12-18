import { useState } from "react";
import { useStore } from "../../store/Store";
import { PageHead, Badge, Empty } from "../../components/ui";
import { ds, D } from "../../utils/format";

function Reply({ id }) {
  const { actions } = useStore();
  const [t, setT] = useState("");
  return (
    <form style={{ display: "flex", gap: 8, flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); if (t.trim()) actions.reply(id, t.trim()); }}>
      <input className="input" placeholder="Write a reply" value={t} onChange={(e) => setT(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
      <button className="btn primary" type="submit">Send reply</button>
    </form>
  );
}

export default function Queries() {
  const { view, invBy } = useStore();
  return (
    <>
      <PageHead title="Queries" sub="Questions from investors" />
      <div className="grid">
        {view.queries.map((q) => (
          <div className="card" key={q.id}>
            <div className="card-h"><h3>{q.subject}</h3><Badge s={q.status} /><div className="r">{invBy(q.inv).name} · {ds(D(q.on))}</div></div>
            <div className="card-b" style={{ display: "grid", gap: 10 }}>
              <p>{q.msg}</p>
              {q.reply ? <div className="note ok"><b>Reply:</b> {q.reply}</div> : <Reply id={q.id} />}
            </div>
          </div>
        ))}
        {!view.queries.length && <Empty>No queries.</Empty>}
      </div>
    </>
  );
}

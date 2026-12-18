import { useStore } from "../../store/Store";
import { PageHead, Icon } from "../../components/ui";
import { ds, D } from "../../utils/format";

export function AnnList() {
  const { db } = useStore();
  return (
    <div className="grid">
      {db.announcements.map((a, i) => (
        <div className="card" key={i}><div className="card-b" style={{ display: "grid", gap: 4 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}><b style={{ fontSize: 14.5 }}>{a.t}</b><span className="muted" style={{ marginLeft: "auto", fontSize: 12.5 }}>{ds(D(a.on))}</span></div>
          <p style={{ color: "var(--fg-2)" }}>{a.b}</p>
        </div></div>
      ))}
    </div>
  );
}

export default function Announcements() {
  const { setUi, role } = useStore();
  return (
    <>
      <PageHead title="Updates" sub="Announcements shown to every investor">
        {role === "admin" && <button className="btn primary" onClick={() => setUi({ modal: { type: "ann" } })}><Icon name="plus" /> New announcement</button>}
      </PageHead>
      <AnnList />
    </>
  );
}

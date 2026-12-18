import { useCallback, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Icon, useOutside } from "../components/ui";
import { useStore } from "../store/Store";
import { allPay } from "../utils/plan";
import { ds, D, initials } from "../utils/format";
import { ADMIN_PAGES, INVESTOR_PAGES } from "../pages/registry";
import InvestorDrawer from "../modals/InvestorDrawer";
import ModalHost from "../modals/ModalHost";

const TITLES = {
  overview: "Overview", districts: "Districts & CRMs", investors: "Investors", requests: "Investment requests", ibs: "IB referrals",
  agreements: "Agreements & MoU", withdrawals: "Withdrawals", queries: "Queries", announcements: "Updates", settings: "Settings",
  investments: "My IDs", returns: "ROI Released", request: "Buy another ID", withdraw: "Withdraw", ask: "Ask a query",
  news: "Announcements", profile: "Profile & Security",
};
const SHORT = {
  overview: "Overview", districts: "Districts", investors: "Investors", requests: "Requests", ibs: "IBs", agreements: "Agreements",
  withdrawals: "Withdraw", queries: "Queries", announcements: "Updates", settings: "Settings", investments: "My IDs", returns: "ROI",
  request: "Add ID", withdraw: "Withdraw", ask: "Query", news: "News", profile: "Profile",
};

function navItems(role, view, released) {
  if (role === "investor")
    return [
      ["overview", "home"], ["investments", "invest"], ["returns", "roi"], ["request", "plus"], ["agreements", "doc"],
      ["withdraw", "payout"], ["ask", "chat"], ["news", "announce"], ["profile", "user"],
    ].map(([p, i]) => ({ p, i }));
  const c = {
    investors: allPay(view.investments, released).filter((p) => p.status === "Due").length,
    requests: view.requests.filter((r) => r.status === "Pending").length,
    ibs: view.investments.filter((x) => x.ib && x.bonus === "Pending").length,
    withdrawals: view.withdrawals.filter((w) => w.status === "Pending").length,
    queries: view.queries.filter((q) => q.status === "Open").length,
  };
  return [
    ["overview", "home"], ...(role === "admin" ? [["districts", "map"]] : []), ["investors", "users"], ["requests", "inbox"],
    ["ibs", "gift"], ["agreements", "doc"], ["withdrawals", "payout"], ["queries", "chat"], ["announcements", "announce"], ["settings", "settings"],
  ].map(([p, i]) => ({ p, i, c: c[p] }));
}

export default function AppShell() {
  const S = useStore();
  const { page = "overview" } = useParams();
  const nav = useNavigate();
  const [pop, setPop] = useState("");
  const closePop = useCallback(() => setPop(""), []);
  const bellRef = useOutside(pop === "bell", closePop);
  const userRef = useOutside(pop === "user", closePop);

  if (!S.auth) return <Navigate to="/" replace />;
  const { role, me, view, db, dist, dName, crmOf, actions, ui, setUi } = S;
  const pages = role === "investor" ? INVESTOR_PAGES : ADMIN_PAGES;
  const Page = pages[page];
  if (!Page || (role === "crm" && page === "districts")) return <Navigate to="/portal/overview" replace />;

  const go = (p) => { setPop(""); setUi({ drawer: null, q: p === "investors" ? ui.q : "" }); nav("/portal/" + p); window.scrollTo(0, 0); };
  const items = navItems(role, view, db.released);
  const nk = role === "investor" ? "investor" : "admin";
  const notifs = db.notifications[nk];
  const unread = notifs.filter((n) => !n.r).length;
  const roleLbl = role === "investor" ? "Investor portal" : role === "crm" ? "CRM · " + dName(me.dist) : "Super Admin";

  return (
    <div className="app2">
      <aside className="rail">
        <div className="seal" title={db.settings.company}>S</div>
        {items.map((n) => (
          <button key={n.p} className={"nav-a " + (page === n.p ? "on" : "")} onClick={() => go(n.p)} title={TITLES[n.p]}>
            <Icon name={n.i} /><span>{SHORT[n.p]}</span>{n.c ? <em className="ct">{n.c}</em> : null}
          </button>
        ))}
      </aside>

      <div className="main2">
        <header className="hd">
          <div className="who-l"><b>{TITLES[page]}</b><span>{db.settings.company} · {roleLbl}</span></div>
          {role === "admin" && (
            <select className="input" aria-label="District" value={dist || ""} onChange={(e) => { actions.setDist(e.target.value || null); setUi({ drawer: null }); }}>
              <option value="">All 31 districts</option>
              {db.districts.map((d) => <option key={d.code} value={d.code}>{d.code} · {d.name}</option>)}
            </select>
          )}
          {role === "crm" && <span className="badge b-blue">{me.dist} · {dName(me.dist)}</span>}
          <form className="gsearch" role="search" onSubmit={(e) => {
            e.preventDefault();
            if (role === "investor") return go("returns");
            go("investors");
          }}>
            <Icon name="search" />
            <input placeholder={role === "investor" ? "Search my payouts" : "Search investors, phone, ID"} aria-label="Search"
              value={ui.q} onChange={(e) => setUi({ q: e.target.value })} />
          </form>
          <div style={{ position: "relative" }} ref={bellRef}>
            <button className="icon-btn" onClick={() => setPop(pop === "bell" ? "" : "bell")} aria-label="Notifications">
              <Icon name="bell" />{unread ? <em>{unread}</em> : null}
            </button>
            {pop === "bell" && (
              <div className="popover">
                <div className="ph2"><b>Notifications</b>{unread ? <button className="linkbtn" style={{ marginLeft: "auto" }} onClick={() => { actions.markAllRead(); setPop(""); }}>Mark all as read</button> : null}</div>
                <div className="pl list">
                  {notifs.map((n, i) => (
                    <div key={i} style={{ cursor: "pointer" }} onClick={() => { actions.readNotif(i); go(role === "investor" && n.go === "announcements" ? "news" : n.go); }}>
                      <span className={"dot " + (n.r ? "" : "unread")} />
                      <div className="grow"><b style={n.r ? { fontWeight: 400 } : undefined}>{n.t}</b><span>{n.b} · {ds(D(n.on))}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ position: "relative" }} ref={userRef}>
            <button className="avatar" onClick={() => setPop(pop === "user" ? "" : "user")} aria-label="Account">{initials(me.name)}</button>
            {pop === "user" && (
              <div className="popover" style={{ width: 250 }}>
                <div className="ph2"><div><b>{me.name}</b><div className="hint">+91 {me.phone}</div></div></div>
                <div className="pl" style={{ padding: 6 }}>
                  <button className="nav-a" onClick={() => go(role === "investor" ? "profile" : "settings")}><Icon name="user" /><span>{role === "investor" ? "Profile & security" : "Settings"}</span></button>
                  <button className="nav-a" onClick={() => { actions.signOut(); nav("/"); window.scrollTo(0, 0); }}><Icon name="logout" /><span>Sign out</span></button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className={"content " + (role === "crm" ? "ro" : "")} key={page + (dist || "")}>
          {role === "crm" && (
            <div className="note info"><b>District CRM · {dName(me.dist)} ({me.dist}).</b> You can add investors, create new ₹10 L IDs and add IBs for your district. Approvals, ROI payouts and IB payments are done by the Super Admin.</div>
          )}
          {role === "admin" && dist && (
            <div className="note info" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <span>Showing <b>{dName(dist)} ({dist})</b> only{crmOf(dist) ? " · CRM " + crmOf(dist).name + " (" + crmOf(dist).id + ")" : " · no CRM assigned"}</span>
              <button className="btn sm" style={{ marginLeft: "auto" }} onClick={() => actions.setDist(null)}>Show all districts</button>
            </div>
          )}
          <Page go={go} />
        </main>
      </div>
      <InvestorDrawer />
      <ModalHost />
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../services/api";
import { makeIds, allPay, TODAY, PACK, IBR, ROI } from "../utils/plan";
import { iso, inr } from "../utils/format";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const AUTH_KEY = "samrudhi-auth";

export function StoreProvider({ children }) {
  const [db, setDb] = useState(null);
  const [error, setError] = useState("");
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(AUTH_KEY)) || null; } catch { return null; }
  });
  const [dist, setDist] = useState(null);          // admin's district filter
  const [ui, setUiState] = useState({ modal: null, drawer: null, q: "" });
  const [toasts, setToasts] = useState([]);

  useEffect(() => { api.loadAll().then(setDb).catch((e) => setError(e.message)); }, []);
  useEffect(() => {
    try { auth ? sessionStorage.setItem(AUTH_KEY, JSON.stringify(auth)) : sessionStorage.removeItem(AUTH_KEY); } catch {}
  }, [auth]);

  const toast = useCallback((t, s = "") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((x) => [...x.slice(-2), { id, t, s }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 3400);
  }, []);

  const setUi = useCallback((p) => setUiState((u) => ({ ...u, ...p })), []);

  /** Apply a change to a copy of the data, then tell the API about it. */
  const mutate = useCallback((action, payload, fn) => {
    setDb((d) => { const n = structuredClone(d); fn(n); return n; });
    api.save(action, payload).catch((e) => toast("Not saved", e.message));
  }, [toast]);

  const value = useMemo(() => {
    if (!db) return { ready: false, error };
    const role = auth?.role || null;
    const activeDist = role === "crm" ? auth.user.dist : role === "admin" ? dist : null;

    // lookups always use the full data
    const invBy = (id) => db.investors.find((i) => i.id === id);
    const ibBy = (id) => db.ibs.find((i) => i.id === id) || { name: "—", id };
    const crmOf = (d) => db.crms.find((c) => c.dist === d);
    const dName = (c) => (db.districts.find((d) => d.code === c) || { name: c }).name;
    const idsOf = (invId) => db.investments.filter((x) => x.inv === invId);

    // district-scoped view for CRM logins and the admin's district filter
    let view = db;
    if (activeDist) {
      const ids = new Set(db.investors.filter((i) => i.dist === activeDist).map((i) => i.id));
      view = {
        ...db,
        investors: db.investors.filter((i) => ids.has(i.id)),
        investments: db.investments.filter((x) => ids.has(x.inv)),
        requests: db.requests.filter((r) => r.dist === activeDist),
        withdrawals: db.withdrawals.filter((w) => ids.has(w.inv)),
        queries: db.queries.filter((q) => ids.has(q.inv)),
        ibs: db.ibs.filter((b) => b.dist === activeDist),
      };
    }
    if (role === "investor") {
      const me = auth.user.id;
      view = {
        ...db,
        investments: db.investments.filter((x) => x.inv === me),
        withdrawals: db.withdrawals.filter((w) => w.inv === me),
        queries: db.queries.filter((q) => q.inv === me),
        requests: db.requests.filter((r) => r.phone === auth.user.phone),
      };
    }
    const me = role === "investor" ? invBy(auth.user.id) || auth.user : auth?.user;

    const newInvestorId = (d) => "SI-" + (1001 + d.investors.length);

    const actions = {
      signIn(role, user) { setAuth({ role, user }); setDist(null); setUi({ modal: null, drawer: null, q: "" }); },
      signOut() { setAuth(null); setDist(null); setUi({ modal: null, drawer: null, q: "" }); },
      setDist,
      release(key) {
        mutate("release-roi", { key }, (d) => d.released.push(key));
        toast("ROI released", "Credited to the investor's bank");
      },
      releaseAll() {
        const keys = allPay(view.investments, db.released).filter((p) => p.status === "Due").map((p) => p.key);
        mutate("release-roi-bulk", { keys }, (d) => d.released.push(...keys));
        toast("All ROI for this month released", keys.length + " payouts");
      },
      payBonus(code) {
        const x = db.investments.find((y) => y.code === code);
        mutate("pay-ib-bonus", { code }, (d) => { const y = d.investments.find((z) => z.code === code); y.bonus = "Paid"; y.bonusOn = iso(TODAY); });
        toast("Referral income paid", inr(x.amount * IBR) + " to " + ibBy(x.ib).name + " · one time");
      },
      approve(id) {
        const r = db.requests.find((y) => y.id === id);
        let made = [], ibk = null;
        mutate("approve-request", { id }, (d) => {
          const rq = d.requests.find((y) => y.id === id); rq.status = "Approved";
          let inv = rq.existing ? d.investors.find((i) => i.id === rq.existing) : d.investors.find((i) => i.phone === rq.phone);
          if (!inv) {
            inv = { id: newInvestorId(d), dist: rq.dist, name: rq.name, phone: rq.phone, city: rq.city, email: "—", bank: "To be added", kyc: "Pending", joined: iso(TODAY) };
            d.investors.push(inv);
          }
          ibk = d.investments.some((x) => x.inv === inv.id) ? null : rq.ib;
          made = makeIds(d.investments, inv.id, rq.amount / PACK, iso(TODAY), ibk);
          d.investments.push(...made);
        });
        const n = r.amount / PACK;
        toast("Approved · " + n + " ID" + (n > 1 ? "s" : "") + " created", r.ib && !r.existing ? "IB " + inr(PACK * IBR) + " one time" : "3% monthly ROI starts next month");
      },
      reject(id) { mutate("reject-request", { id }, (d) => { d.requests.find((y) => y.id === id).status = "Rejected"; }); toast("Request rejected"); },
      setWithdrawal(id, s) { mutate("update-withdrawal", { id, status: s }, (d) => { d.withdrawals.find((y) => y.id === id).status = s; }); toast("Withdrawal " + s.toLowerCase()); },
      reply(id, text) { mutate("reply-query", { id, text }, (d) => { const q = d.queries.find((y) => y.id === id); q.reply = text; q.status = "Answered"; }); toast("Reply sent"); },
      createInvestor(data, n, ib) {
        if (db.investors.some((i) => i.phone === data.phone)) return "This number already belongs to an investor. Use Existing investor instead.";
        let made = [];
        mutate("create-investor", { ...data, ids: n, ib }, (d) => {
          const inv = { id: newInvestorId(d), ...data, email: "—", bank: "To be added", kyc: "Pending", joined: iso(TODAY) };
          d.investors.push(inv);
          made = makeIds(d.investments, inv.id, n, iso(TODAY), ib);
          d.investments.push(...made);
        });
        toast(n + " ID" + (n > 1 ? "s" : "") + " created for " + data.name, ib ? "IB " + inr(PACK * IBR) + " one time" : "3% monthly ROI on each ID");
        return null;
      },
      addIds(invId, n) {
        mutate("add-ids", { invId, ids: n }, (d) => d.investments.push(...makeIds(d.investments, invId, n, iso(TODAY), null)));
        toast(n + " new ID" + (n > 1 ? "s" : "") + " for " + invBy(invId).name, "+" + inr(n * PACK * ROI) + " per month");
      },
      editInvestor(id, patch) {
        if (db.investors.some((x) => x.phone === patch.phone && x.id !== id)) return "Another investor already uses this number.";
        mutate("edit-investor", { id, ...patch }, (d) => Object.assign(d.investors.find((i) => i.id === id), patch));
        toast("Investor updated", patch.name);
        return null;
      },
      addIb(data) {
        let id;
        mutate("add-ib", data, (d) => { id = "IB-" + data.dist + "-" + String(d.ibs.filter((b) => b.dist === data.dist).length + 1).padStart(2, "0"); d.ibs.push({ id, ...data }); });
        toast("IB added", data.name);
      },
      addCrm(data) {
        if (db.crms.some((c) => c.phone === data.phone)) return "This number already has a CRM login.";
        mutate("add-crm", data, (d) => { const id = "CRM-" + data.dist + "-" + String(d.crms.filter((c) => c.dist === data.dist).length + 1).padStart(2, "0"); d.crms.push({ id, ...data }); });
        toast("CRM login created", data.name + " · " + dName(data.dist));
        return null;
      },
      addAnnouncement(t, b) { mutate("add-announcement", { t, b }, (d) => d.announcements.unshift({ t, b, on: iso(TODAY) })); toast("Announcement published"); },
      requestIds(amount, note, utr) {
        mutate("request-ids", { amount, note, utr }, (d) => d.requests.unshift({
          id: "RQ-" + (304 + d.requests.length), dist: me.dist, name: me.name, phone: me.phone, city: me.city,
          amount, kind: "Existing investor", ib: null, on: iso(TODAY), status: "Pending", note, existing: me.id,
        }));
        toast("Request sent", "The Super Admin will approve it after checking the payment");
      },
      requestWithdrawal(code) {
        const x = db.investments.find((y) => y.code === code);
        mutate("request-withdrawal", { code }, (d) => d.withdrawals.unshift({
          id: "WD-" + (503 + d.withdrawals.length), inv: me.id, type: "Principal (" + code + ")", amount: x.amount, on: iso(TODAY), status: "Pending", to: me.bank,
        }));
        toast("Withdrawal requested");
      },
      ask(subject, msg) {
        mutate("ask-query", { subject, msg }, (d) => d.queries.unshift({ id: "Q-" + (72 + d.queries.length), inv: me.id, subject, msg, on: iso(TODAY), status: "Open", reply: "" }));
        toast("Query sent", "We usually reply within one working day");
      },
      markAllRead() { const k = role === "investor" ? "investor" : "admin"; mutate("read-notifications", {}, (d) => d.notifications[k].forEach((n) => (n.r = true))); },
      readNotif(i) { const k = role === "investor" ? "investor" : "admin"; mutate("read-notification", { i }, (d) => { d.notifications[k][i].r = true; }); },
    };

    return {
      ready: true, db, view, auth, role, me, dist: activeDist, ui, setUi, toast, toasts,
      invBy, ibBy, crmOf, dName, idsOf, actions,
    };
  }, [db, error, auth, dist, ui, toasts, mutate, toast, setUi]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

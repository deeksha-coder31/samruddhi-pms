// Business rules of the investment plan. Keep these in one place:
// the backend must use the same rules when the database is connected.
import settings from "../data/settings.json";
import { D, addM, mon } from "./format";

export const ROI = settings.roi;        // 3% every month, on every investment ID
export const IBR = settings.ibRate;     // 5% one time to the IB, on the investor's first ID only
export const PACK = settings.pack;      // ₹10,00,000 per investment ID
export const TODAY = D(settings.asOf);  // demo "today"; use new Date() in production

/** The 12 monthly payouts of one investment ID. */
export function schedule(x, released = []) {
  const s = D(x.start);
  const monthStart = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
  const out = [];
  for (let k = 1; k <= 12; k++) {
    const d = addM(s, k);
    const key = x.code + "#" + k;
    const thisMonth = d.getMonth() === TODAY.getMonth() && d.getFullYear() === TODAY.getFullYear();
    const status = d < monthStart ? "Paid" : thisMonth ? (released.includes(key) ? "Paid" : "Due") : "Scheduled";
    out.push({ k, key, date: d, amount: x.amount * ROI, status, code: x.code, inv: x.inv });
  }
  return out;
}
export const allPay = (investments, released) => investments.flatMap((x) => schedule(x, released));
export const paidOf = (x, released) => schedule(x, released).filter((p) => p.status === "Paid");

/** Every ₹10 L becomes its own ID: SI-1001-01, SI-1001-02 ... Only the first ID carries the IB's one-time 5%. */
export function makeIds(investments, invId, n, start, ib) {
  const have = investments.filter((x) => x.inv === invId).length;
  const out = [];
  for (let k = 1; k <= n; k++) {
    const first = have === 0 && k === 1;
    const x = {
      code: invId + "-" + String(have + k).padStart(2, "0"),
      inv: invId,
      amount: PACK,
      kind: first ? "First ID" : "Additional ID",
      start,
      ib: first ? ib || null : null,
    };
    if (first && ib) { x.bonus = "Pending"; x.bonusOn = null; }
    out.push(x);
  }
  return out;
}

export function previewIds(investments, invId, n) {
  const have = investments.filter((x) => x.inv === invId).length;
  return Array.from({ length: n }, (_, k) => invId + "-" + String(have + k + 1).padStart(2, "0"));
}

export function monthsSeries(pays) {
  const out = [];
  for (let k = 7; k >= 0; k--) {
    const m = new Date(TODAY.getFullYear(), TODAY.getMonth() - k, 1);
    const v = pays
      .filter((p) => p.status === "Paid" && p.date.getMonth() === m.getMonth() && p.date.getFullYear() === m.getFullYear())
      .reduce((s, p) => s + p.amount, 0);
    out.push({ l: mon(m), v });
  }
  return out;
}

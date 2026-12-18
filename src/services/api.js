/**
 * Data layer — the ONLY file that knows where data comes from.
 *
 * Today: demo data from the JSON files in src/data (kept in memory, resets on refresh).
 * Later: set VITE_API_URL in .env and fill in the fetch calls below with your backend
 * (e.g. a Vercel serverless API talking to your database). Pages never import the JSON
 * files directly, so nothing else needs to change when the database is connected.
 */
import settings from "../data/settings.json";
import districts from "../data/districts.json";
import staff from "../data/staff.json";
import crms from "../data/crms.json";
import investors from "../data/investors.json";
import ibs from "../data/ibs.json";
import investments from "../data/investments.json";
import requests from "../data/requests.json";
import withdrawals from "../data/withdrawals.json";
import queries from "../data/queries.json";
import announcements from "../data/announcements.json";
import notifications from "../data/notifications.json";

const API_URL = import.meta.env.VITE_API_URL || "";
export const usingDemoData = !API_URL;

const clone = (o) => JSON.parse(JSON.stringify(o));

/** Everything the portal needs on first load. */
export async function loadAll() {
  if (API_URL) {
    const res = await fetch(API_URL + "/bootstrap", { credentials: "include" });
    if (!res.ok) throw new Error("Could not load data");
    return res.json();
  }
  return clone({
    settings, districts, staff, crms, investors, ibs, investments,
    requests, withdrawals, queries, announcements, notifications,
    released: [],
  });
}

/**
 * Save a change. In demo mode the change only lives in memory.
 * With a backend, send it to the API, e.g. POST /investors, PATCH /requests/:id.
 */
export async function save(action, payload) {
  if (!API_URL) return { ok: true };
  const res = await fetch(API_URL + "/actions/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Save failed: " + action);
  return res.json();
}

/** OTP login. Demo: the code is generated in the browser and shown on screen. */
export async function sendOtp(role, phone) {
  if (API_URL) {
    const res = await fetch(API_URL + "/auth/send-otp", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, phone }),
    });
    if (!res.ok) throw new Error((await res.json()).message || "Could not send OTP");
    return { demoCode: null };
  }
  return { demoCode: String(Math.floor(100000 + Math.random() * 900000)) };
}

export async function verifyOtp(role, phone, code, demoCode) {
  if (API_URL) {
    const res = await fetch(API_URL + "/auth/verify-otp", {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ role, phone, code }),
    });
    return res.ok;
  }
  return code === demoCode;
}

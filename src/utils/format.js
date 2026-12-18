export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export const lakh = (n) => {
  const l = n / 100000;
  return "₹" + (Number.isInteger(l) ? l : l.toFixed(2).replace(/0$/, "")) + " L";
};
export const D = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const ds = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
export const mon = (d) => d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
export const addM = (d, k) => {
  const x = new Date(d.getFullYear(), d.getMonth() + k, 1);
  const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(d.getDate(), last));
  return x;
};
export const iso = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const rs = (n) => "Rs. " + Math.round(n).toLocaleString("en-IN");
export const mask = (p) => "+91 " + p.slice(0, 2) + "••••••" + p.slice(-2);

export function words(n) {
  n = Math.round(n);
  if (!n) return "Zero";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""));
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") + (x % 100 ? two(x % 100) : "");
  const out = [];
  const cr = Math.floor(n / 1e7); n %= 1e7;
  const l = Math.floor(n / 1e5); n %= 1e5;
  const t = Math.floor(n / 1000); n %= 1000;
  if (cr) out.push(two(cr) + " Crore");
  if (l) out.push(two(l) + " Lakh");
  if (t) out.push(two(t) + " Thousand");
  if (n) out.push(three(n));
  return out.join(" ");
}

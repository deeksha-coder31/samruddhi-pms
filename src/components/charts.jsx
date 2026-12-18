import { inr } from "../utils/format";

const axisL = (v) => (!v ? "0" : v >= 1e5 ? +(v / 1e5).toFixed(2) + " L" : +(v / 1000).toFixed(1) + "K");

export function BarChart({ data, h = 200, gold = false }) {
  const W = 640, H = h, pl = 56, pb = 26, pt = 10;
  const max = Math.max(...data.map((d) => d.v), 1);
  const p = Math.pow(10, Math.floor(Math.log10(max)));
  const m = max / p;
  const nice = (m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  const bw = (W - pl - 10) / data.length;
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bar chart">
        {[0, 1, 2, 3, 4].map((i) => {
          const y = pt + (H - pt - pb) * (1 - i / 4);
          return (
            <g key={i}>
              <line className="gl" x1={pl} x2={W - 6} y1={y} y2={y} />
              <text x={pl - 8} y={y + 4} textAnchor="end">{axisL((nice * i) / 4)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const bh = (H - pt - pb) * (d.v / nice);
          const x = pl + i * bw + bw * 0.2;
          return (
            <g key={i}>
              <rect className={"bar " + (gold && i === data.length - 1 ? "g" : "")} x={x} y={H - pb - bh} width={bw * 0.6} height={bh} rx="3">
                <title>{d.l}: {inr(d.v)}</title>
              </rect>
              <text x={x + bw * 0.3} y={H - 8} textAnchor="middle">{d.l}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const KPOS = { BDR: [3, 0], VJP: [1, 1], KLB: [2, 1], YDG: [3, 1], BGM: [0, 2], BGK: [1, 2], KPL: [2, 2], RCR: [3, 2], UKA: [0, 3], DWD: [1, 3], GDG: [2, 3], BLY: [3, 3], HVR: [1, 4], DVG: [2, 4], VJN: [3, 4], UDP: [0, 5], SMG: [1, 5], CTA: [2, 5], CBP: [3, 5], DKA: [0, 6], CKM: [1, 6], TMK: [2, 6], KLR: [4, 6], BUR: [3, 6], KDG: [0, 7], HSN: [1, 7], BRR: [2, 7], RMN: [3, 7], MYS: [1, 8], MDY: [2, 8], CMN: [2, 9] };
function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** Karnataka's 31 districts as a tile map, shaded by amount invested. */
export function KarnatakaMap({ vals = {}, onPick, me, dName, maxWidth = 250 }) {
  const S2 = 50, G = 6, max = Math.max(1, ...Object.values(vals));
  const W = 5 * (S2 + G) + G, H = 10 * (S2 + G) + G;
  return (
    <svg className="kmap" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth }}>
      {Object.entries(KPOS).map(([c, [x, y]]) => {
        const v = vals[c] || 0, t = v ? 0.25 + 0.75 * (v / max) : 0;
        const fill = v ? mixHex("#F1E6C8", "#8E6B1F", t) : "#ECE8DE";
        return (
          <g key={c} className={"t " + (me === c ? "me" : "")} onClick={onPick ? () => onPick(c) : undefined} style={onPick ? undefined : { cursor: "default" }}>
            <title>{dName(c)}{v ? " · " + inr(v) : ""}</title>
            <rect x={G + x * (S2 + G)} y={G + y * (S2 + G)} width={S2} height={S2} fill={fill} rx="7" />
            <text x={G + x * (S2 + G) + S2 / 2} y={G + y * (S2 + G) + S2 / 2 + 4} textAnchor="middle" className={t > 0.55 ? "" : "dk"}>{c}</text>
          </g>
        );
      })}
    </svg>
  );
}

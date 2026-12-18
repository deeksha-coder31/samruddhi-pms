import settings from "../data/settings.json";
import { D, ds, addM, rs, words } from "./format";
import { ROI } from "./plan";

/** Builds the text of the bond-paper agreement or the MoU for one investment ID. */
export function docData(x, kind, { investor: i, ib, crm, distName }) {
  const s = D(x.start);
  const no = (kind === "mou" ? "MOU-" : "AGR-") + x.code;
  const head = kind === "mou" ? "MEMORANDUM OF UNDERSTANDING" : "INVESTMENT AGREEMENT";
  const company = settings.company;
  const parties = [
    `This ${kind === "mou" ? "Memorandum of Understanding" : "Agreement"} is made at Bengaluru on ${ds(s)} between:`,
    `${company}, having its office at Bengaluru, Karnataka, hereinafter called "the Company";`,
    `AND ${i.name}, Investor ID ${i.id}, resident of ${i.city}, ${distName} District, Karnataka, Mobile +91 ${i.phone}, hereinafter called "the Investor".`,
  ];
  const terms =
    kind === "mou"
      ? [
          `Purpose: the Investor places funds with the Company for its real estate projects in Karnataka, and the Company pays a fixed monthly return as set out below.`,
          `Amount: ${rs(x.amount)} (Rupees ${words(x.amount)} only), recorded as investment ID ${x.code}.`,
          `Return: a fixed 3% of the amount every month, that is ${rs(x.amount * ROI)} (Rupees ${words(x.amount * ROI)} only), paid on day ${s.getDate()} of each month.`,
          `Referral: ${ib ? `introduced by IB ${ib.name} (${ib.id}). The IB receives a one-time referral income of 5% on the Investor's first ID only, paid by the Company; the Investor pays nothing to the IB.` : "the Investor joined directly; no referral income applies."}`,
          `District support: ${crm ? `${crm.name} (${crm.id}), CRM for ${distName} district, is the Investor's contact.` : "the head office, Bengaluru, is the Investor's contact."}`,
          `Both parties will sign a detailed Investment Agreement on stamp paper; that agreement prevails over this MoU.`,
        ]
      : [
          `Investment amount: the Investor has paid ${rs(x.amount)} (Rupees ${words(x.amount)} only) to the Company for investment ID ${x.code}, received on ${ds(s)}.`,
          `Monthly return: the Company shall pay a fixed return of 3% per month, that is ${rs(x.amount * ROI)} every month, to the Investor's bank account (${i.bank}) on day ${s.getDate()} of each month, the first payment falling on ${ds(addM(s, 1))}.`,
          `Investment IDs: every Rs. 10,00,000 invested is a separate investment ID with its own agreement, start date and 3% monthly return. Rs. 20,00,000 creates two IDs.`,
          `Referral income: ${ib ? `the Investor was introduced by ${ib.name} (${ib.id}). The Company pays the IB a one-time referral income of 5% of the Investor's first ID only. No monthly bonus is payable to the IB.` : "the Investor joined directly and no referral income is payable."}`,
          `Withdrawal: the Investor may request withdrawal of the principal through the investor portal. The Company shall process approved requests to the registered bank account.`,
          `Records: the investor portal shows every payout, statement and this agreement. The Investor's registered mobile number is used for login by SMS OTP.`,
          `Jurisdiction: this Agreement is governed by the laws of India, and courts at Bengaluru shall have jurisdiction.`,
        ];
  return {
    no, head, parties, terms,
    sign: [["For " + company, "Authorised Signatory"], [i.name, "Investor"]],
    stamp: kind === "mou" ? "" : "NON-JUDICIAL e-STAMP PAPER · Karnataka · Rs. 500",
  };
}

/** Saves the document as a PDF in the browser. */
export async function downloadPdf(d, filename) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const W = 595, M = 56;
  let y = 60;
  const line = (t, { size = 11, bold = false, center = false, gap = 6, font = "times" } = {}) => {
    pdf.setFont(font, bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.splitTextToSize(t, W - 2 * M).forEach((l) => {
      if (y > 790) { pdf.addPage(); y = 60; }
      pdf.text(l, center ? W / 2 : M, y, center ? { align: "center" } : undefined);
      y += size * 1.4;
    });
    y += gap;
  };
  if (d.stamp) {
    pdf.setDrawColor(138, 109, 43); pdf.setLineWidth(1.5); pdf.rect(M, y - 16, W - 2 * M, 28);
    line(d.stamp, { size: 10, bold: true, center: true, font: "helvetica", gap: 14 });
  }
  line(d.head, { size: 16, bold: true, center: true, font: "helvetica", gap: 2 });
  line("No. " + d.no, { size: 10, center: true, font: "helvetica", gap: 16 });
  d.parties.forEach((t) => line(t));
  line("The parties agree as follows:", { gap: 4 });
  d.terms.forEach((t, k) => line(k + 1 + ". " + t));
  y += 40;
  if (y > 760) { pdf.addPage(); y = 100; }
  pdf.setDrawColor(150); pdf.setLineWidth(0.6);
  pdf.line(M, y, M + 200, y); pdf.line(W - M - 200, y, W - M, y); y += 14;
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(10);
  pdf.text(d.sign[0][0], M, y); pdf.text(d.sign[1][0], W - M - 200, y); y += 13;
  pdf.setFont("helvetica", "normal");
  pdf.text(d.sign[0][1], M, y); pdf.text(d.sign[1][1], W - M - 200, y);
  pdf.setFontSize(8); pdf.setTextColor(140);
  pdf.text("Sample format. Final wording to be approved by the company's legal advisor.", M, 815);
  pdf.save(filename);
}

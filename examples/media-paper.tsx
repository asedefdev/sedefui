import type { MediaPage, MediaPlace } from "@/registry/sedef/ui/media-view"

// These are pictures of paper and of a yard, not parts of an interface: they look the same in every theme. So they take nothing from it, and the checker finds raw values here. An app shows its own scans, with an <img> or a canvas.

const text = (x: number, y: number, value: string, more: React.SVGProps<SVGTextElement> = {}) => (
  <text x={x} y={y} fontSize="13" fill="currentColor" {...more}>
    {value}
  </text>
)
const quiet = { fill: "#767a85", fontSize: 11 }
const lines = [
  ["Steel plate S355, 12 mm", "18", "1,420.00", "25,560.00"],
  ["Steel plate S355, 20 mm", "6", "2,310.00", "13,860.00"],
  ["Cutting to size", "24", "25.00", "600.00"],
  ["Freight to Bilecik", "1", "155.00", "155.00"],
]
const invoice = (
  <svg viewBox="0 0 600 800" width="600" height="800" fontFamily="var(--font-sans, sans-serif)" color="#23262e">
    <path d="M0 0h600v800H0z" fill="#fff" />
    <path d="M48 62h28v28H48z M80 62h12v28H80z" fill="#23262e" />
    {text(104, 82, "Nordwerk Metall GmbH", { fontSize: 18, fontWeight: 600 })}
    {text(48, 116, "Hafenstraße 41, 20457 Hamburg, Germany", quiet)}
    {text(400, 82, "Invoice", { fontSize: 22, fontWeight: 600 })}
    {text(400, 116, "Number", quiet)}
    {text(480, 116, "RE 20931", { fontWeight: 600 })}
    {text(400, 138, "Date", quiet)}
    {text(480, 138, "20 Dec 2026")}
    {text(400, 160, "Due", quiet)}
    {text(480, 160, "19 Jan 2027")}
    {text(48, 176, "For", quiet)}
    {text(48, 198, "Marmara Seramik Sanayi ve Ticaret A.Ş.", { fontWeight: 600 })}
    {text(48, 218, "Organize Sanayi Bölgesi, Bilecik, Türkiye")}
    {text(48, 238, "Order PO-1182")}
    <rect x="48" y="276" width="504" height="30" rx="6" fill="#eef0f3" />
    {text(60, 295, "What", quiet)}
    {text(350, 295, "Pieces", { ...quiet, textAnchor: "end" })}
    {text(440, 295, "Each", { ...quiet, textAnchor: "end" })}
    {text(540, 295, "Sum", { ...quiet, textAnchor: "end" })}
    {lines.map(([what, many, each, sum], index) => (
      <g key={what}>
        {text(60, 334 + index * 34, what!)}
        {text(350, 334 + index * 34, many!, { textAnchor: "end" })}
        {text(440, 334 + index * 34, each!, { textAnchor: "end" })}
        {text(540, 334 + index * 34, sum!, { textAnchor: "end" })}
      </g>
    ))}
    {text(400, 510, "Net", quiet)}
    {text(540, 510, "40,175.00", { textAnchor: "end" })}
    {text(400, 534, "VAT 20%", quiet)}
    {text(540, 534, "8,035.00", { textAnchor: "end" })}
    {text(400, 570, "Total", { fontWeight: 600, fontSize: 15 })}
    {text(540, 570, "€48,210.00", { textAnchor: "end", fontWeight: 600, fontSize: 17 })}
    {text(48, 660, "Please pay to", quiet)}
    {text(48, 682, "DE89 3704 0044 0532 0130 00", { fontWeight: 600 })}
    {text(48, 704, "Nordwerk Metall GmbH, with the number of the invoice")}
    {/* A stamp and a signature, as they come out of a scanner. */}
    <g transform="translate(22 14) rotate(-9 440 680)" fill="none" stroke="#3c5a9a" strokeWidth="2.5" opacity="0.75">
      <rect x="372" y="648" width="150" height="58" rx="10" />
      <text x="447" y="673" textAnchor="middle" fontSize="13" fontWeight="600" fill="#3c5a9a" stroke="none">
        RECEIVED
      </text>
      <text x="447" y="692" textAnchor="middle" fontSize="12" fill="#3c5a9a" stroke="none">
        22 DEC 2026
      </text>
    </g>
  </svg>
)
const note = (
  <svg viewBox="0 0 600 800" width="600" height="800" fontFamily="var(--font-sans, sans-serif)" color="#23262e">
    <path d="M0 0h600v800H0z" fill="#fff" />
    {text(48, 84, "Delivery note", { fontSize: 22, fontWeight: 600 })}
    {text(48, 108, "LS 7710, 18 December 2026", quiet)}
    {text(48, 170, "Carrier", quiet)}
    {text(160, 170, "Hansa Spedition, HH KL 2204")}
    {text(48, 196, "Weight", quiet)}
    {text(160, 196, "8,460 kg", { fontWeight: 600 })}
    {text(48, 222, "Order", quiet)}
    {text(160, 222, "PO-1182")}
    {[0, 1, 2, 3].map((index) => (
      <g key={index}>
        <rect x="48" y={272 + index * 62} width="504" height="50" rx="8" fill="#f1f3f5" />
        <rect
          x="64"
          y={286 + index * 62}
          width="22"
          height="22"
          rx="5"
          fill="#fff"
          stroke="#9aa0ab"
          strokeWidth="1.5"
        />
        {index !== 2 && (
          <path
            d={`M69 ${297 + index * 62}l5 6 9-13`}
            stroke="#3c5a9a"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        )}
        {text(
          104,
          301 + index * 62,
          ["Pallet 1, plates of 12 mm", "Pallet 2, plates of 12 mm", "Pallet 3, plates of 20 mm", "Box, papers"][
            index
          ]!,
        )}
      </g>
    ))}
    {text(330, 425, "corner bent", {
      fill: "#3c5a9a",
      fontSize: 19,
      fontStyle: "italic",
      transform: "rotate(-4 330 425)",
    })}
    <path
      d="M60 660c18-40 34-46 30-12s22 6 34-14 14 26 30 10 24-26 38-8 30 4 52-10"
      fill="none"
      stroke="#3c5a9a"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path d="M48 684h230" stroke="#c4c8d0" strokeWidth="1.5" />
    {text(48, 704, "Taken in by Selin Aras", quiet)}
  </svg>
)
const photo = (
  <svg viewBox="0 0 800 600" width="800" height="600">
    <path d="M0 0h800v600H0z" fill="#c9ccd1" />
    <path d="M0 390h800v210H0z" fill="#a3a7ae" />
    <path d="M0 0h800v70H0z" fill="#b6bac1" />
    <path d="M90 70h14v320H90z M690 70h14v320h-14z" fill="#aeb2b9" />
    {/* The pallet and its plates. */}
    <path d="M170 470h460v22H170z M180 492h50v26h-50z M375 492h50v26h-50z M570 492h50v26h-50z" fill="#8a6b4a" />
    <path d="M170 470h460v8H170z" fill="#a5845f" />
    {[0, 1, 2, 3, 4].map((index) => (
      <g key={index}>
        <path d={`M196 ${444 - index * 28}h408v22H196z`} fill={index % 2 ? "#5d646f" : "#6b727d"} />
        <path d={`M196 ${444 - index * 28}h408v5H196z`} fill="#8d95a1" />
      </g>
    ))}
    <path d="M536 332h68v22h-46z" fill="#c9ccd1" />
    <path d="M536 332l54-20 14 20-46 22z" fill="#767e8a" />
    <path d="M536 332l54-20 3 5-50 20z" fill="#a4acb8" />
    <path d="M300 326h10v144h-10z M480 326h10v144h-10z" fill="#2c2f36" />
    <rect x="360" y="368" width="70" height="46" rx="3" fill="#f2f2ef" />
    <path d="M368 380h40M368 390h52M368 400h30" stroke="#8b8f97" strokeWidth="3" />
  </svg>
)
export const mediaPages: MediaPage[] = [
  { id: "invoice", name: "Invoice", width: 600, height: 800, view: invoice },
  { id: "note", name: "Delivery", width: 600, height: 800, view: note },
  { id: "photo", name: "Photo", width: 800, height: 600, view: photo },
]
export const mediaPlaces: MediaPlace[] = [
  { id: "number", name: "Number", value: "RE 20931", page: "invoice", x: 480, y: 104, width: 62, height: 16 },
  { id: "due", name: "Due", value: "19 Jan 2027", page: "invoice", x: 480, y: 148, width: 76, height: 16 },
  { id: "total", name: "Total", value: "€48,210.00", page: "invoice", x: 400, y: 552, width: 142, height: 24 },
  { id: "iban", name: "IBAN", value: "DE89 … 3000", page: "invoice", x: 48, y: 670, width: 190, height: 16 },
  { id: "weight", name: "Weight", value: "8,460 kg", page: "note", x: 160, y: 184, width: 56, height: 16 },
  { id: "damage", name: "Damage", value: "One corner bent", page: "photo", x: 530, y: 306, width: 82, height: 54 },
]

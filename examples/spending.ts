import type { PartItem } from "@/registry/sedef/ui/parts"
import type { Language } from "./language"
import { speak } from "./language"

type Row = [name: string, value: number, parts?: Row[]]
const read = (rows: Row[], above = ""): PartItem[] =>
  rows.map(([name, value, parts]) => {
    const id = above ? `${above}.${name}` : name
    return parts ? { id, name, parts: read(parts, id) } : { id, name, value: value * 1000 }
  })

/** What a company of some size spent in a year, in thousands of euros: on what, and then with whom. */
export function spending(language: Language): PartItem[] {
  const t = speak(language)
  const others: Row[] = [
    [t("Insurance", "Sigorta", "التأمين"), 412],
    [t("Training", "Eğitim", "التدريب"), 236],
    [t("Audit", "Bağımsız denetim", "التدقيق"), 184],
    [t("Travel", "Seyahat", "السفر"), 171],
    [t("Memberships", "Üyelikler", "العضويات"), 38],
    [t("Postage", "Posta", "البريد"), 21],
  ]
  return read([
    [
      t("Production", "Üretim", "الإنتاج"),
      0,
      [
        [
          t("Steel", "Çelik", "الفولاذ"),
          0,
          [
            ["Nordwerk Metall", 2140],
            ["Aciers Lorrains", 910],
            ["Karadeniz Demir", 480],
            ["Tubi Bresciani", 190],
          ],
        ],
        [
          t("Machines", "Makineler", "الآلات"),
          0,
          [
            ["Rheintal Hydraulik", 1260],
            ["Ferrari & Conti", 730],
            ["Brabant Tools", 220],
          ],
        ],
        [t("Energy", "Enerji", "الطاقة"), 1480],
        [t("Maintenance", "Bakım", "الصيانة"), 890],
        [t("Packaging", "Ambalaj", "التغليف"), 520],
        [t("Protective wear", "İş giysileri", "ملابس الوقاية"), 130],
        [t("Lubricants", "Yağlar", "مواد التشحيم"), 95],
        [t("Calibration", "Kalibrasyon", "المعايرة"), 60],
      ],
    ],
    [
      t("Logistics", "Lojistik", "اللوجستيات"),
      0,
      [
        ["Hansa Spedition", 2380],
        ["Transportes Douro", 1520],
        ["Ege Nakliyat", 990],
        [t("Storage", "Depolama", "التخزين"), 760],
        [t("Customs", "Gümrük", "الجمارك"), 410],
        [t("Pallets", "Paletler", "المنصات"), 140],
      ],
    ],
    [
      t("Facilities", "Tesisler", "المرافق"),
      0,
      [
        [t("Rent", "Kira", "الإيجار"), 2650],
        [t("Cleaning", "Temizlik", "التنظيف"), 780],
        [t("Security", "Güvenlik", "الأمن"), 640],
        [t("Repairs", "Onarım", "الإصلاحات"), 330],
        [t("Furniture", "Mobilya", "الأثاث"), 90],
      ],
    ],
    [
      t("IT", "Bilişim", "تقنية المعلومات"),
      0,
      [
        [t("Licences", "Lisanslar", "التراخيص"), 1720],
        [t("Servers", "Sunucular", "الخوادم"), 1090],
        [t("Laptops", "Bilgisayarlar", "الحواسيب"), 610],
        [t("Support", "Destek", "الدعم"), 280],
      ],
    ],
    [
      t("Marketing", "Pazarlama", "التسويق"),
      0,
      [
        [t("Fairs", "Fuarlar", "المعارض"), 1340],
        [t("Agencies", "Ajanslar", "الوكالات"), 870],
        [t("Print", "Baskı", "الطباعة"), 260],
      ],
    ],
    ...others,
  ])
}

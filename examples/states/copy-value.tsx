"use client"

import { CopyButton, CopyValue, LinkValue } from "@/registry/sedef/ui/copy-value"

export function CopyValueStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const labels = {
    copy: (name: string) => t(`${name} kopyala`, `Copy ${name}`),
    copied: t("Kopyalandı", "Copied"),
    refused: (keys: string) => t(`${keys} tuşlarına basın`, `Press ${keys}`),
    newTab: t("yeni sekmede açılır", "opens in a new tab"),
  }
  return (
    <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
      <div>
        <CopyValue
          name={t("Hesabın sahibi", "Holder")}
          value={
            arabic
              ? "شركة الخليج للتجارة"
              : t("Marmara Seramik Sanayi ve Dış Ticaret Anonim Şirketi", "Marmara Seramik")
          }
          labels={labels}
        />
        <CopyValue
          name="IBAN"
          value="TR33 0006 1005 1978 6457 8413 26"
          copies="TR330006100519786457841326"
          labels={labels}
        />
        <CopyValue name={t("Dosya parolası", "Password")} value="" copies="example" secret labels={labels} />
        <LinkValue
          name={arabic ? "الصفحة" : t("İzlenen sayfa", "Page")}
          value="https://example.com/tr/kurumsal/satin-alma/duyurular/2027/ocak/yeni-tedarikci-kosullari.html?dil=tr&bolum=3"
          labels={labels}
        />
        <LinkValue name={arabic ? "الصفحة" : t("İzlenen sayfa", "Page")} value="javascript:alert(1)" labels={labels} />
        <LinkValue
          bare
          canOpen={false}
          name={t("Davet", "Invitation")}
          value="https://example.com/invite/8f2c-41d7"
          labels={labels}
        />
        <LinkValue
          bare
          name={t("Davet", "Invitation")}
          value={undefined}
          labels={{ ...labels, making: t("Bağlantı hazırlanıyor", "Making a link") }}
        />
        <LinkValue
          bare
          lines={2}
          copyable={false}
          name={t("Davet", "Invitation")}
          value={undefined}
          labels={{ ...labels, making: t("Bağlantı hazırlanıyor", "Making a link") }}
        />
        <LinkValue bare name={t("Sayfa", "Page")} value="https://example.com/fiyatlar" labels={labels} />
      </div>
      <div className="flex flex-wrap items-center gap-(--space-item)">
        <CopyButton text="example" labels={labels}>
          {t("Hepsini kopyala", "Copy all")}
        </CopyButton>
        <CopyButton text="example" labels={labels} disabled>
          {t("Hepsini kopyala", "Copy all")}
        </CopyButton>
        <CopyButton
          text="example"
          labels={labels}
          variant="ghost"
          size="icon"
          aria-label={t("Hepsini kopyala", "Copy all")}
        />
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/sedef/ui/empty"
import { Item, ItemList } from "@/registry/sedef/ui/item-list"
import { SplitView } from "@/registry/sedef/ui/split-view"
import { type Language, speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

function One({ language, isEmpty = false, first = false }: { language: Language; isEmpty?: boolean; first?: boolean }) {
  const say = speak(language)
  const cases = isEmpty
    ? []
    : [
        [say("Late delivery", "Dördüncü salona gelecek malzeme hâlâ yolda", "تأخر التسليم"), "C-311"],
        [say("Wrong amount", "Faturadaki tutar siparişteki tutarı tutmuyor", "مبلغ خاطئ"), "C-308"],
        [say("Two pallets damaged", "İki palet hasarlı geldi, fotoğrafları ekte", "تلف منصتين"), "C-305"],
      ]
  const [at, setAt] = React.useState(isEmpty ? undefined : "C-311")
  const [isOpen, setOpen] = React.useState(first)
  const chosen = cases.find(([, id]) => id === at)
  return (
    <SplitView
      className="h-80"
      labels={{
        divider: say("Width of the list", "Listenin genişliği", "عرض القائمة"),
        back: say("All cases", "Bütün dosyalar", "كل الحالات"),
      }}
      open={isOpen}
      onOpenChange={setOpen}
      list={
        <ItemList
          label={say("Cases", "Dosyalar", "الحالات")}
          value={at}
          onValueChange={(value) => {
            setAt(value)
            setOpen(true)
          }}
          empty={say("No case is open", "Açık dosya yok", "لا توجد حالات")}
        >
          {cases.map(([title, id]) => (
            <Item key={id} value={id} title={title!} note={id} />
          ))}
        </ItemList>
      }
    >
      {chosen ? (
        <div className="flex flex-col gap-2 px-(--control-padding) pt-1">
          <h3 className="text-lg font-medium tracking-tight text-pretty">{chosen[0]}</h3>
          <p className="text-pretty text-muted-foreground">
            {say(
              "The supplier has until 8 January to answer.",
              "Tedarikçinin cevap vermek için 8 Ocak akşamına kadar vakti var. Cevap gelmezse dosya satın almaya geri döner.",
              "أمام المورّد حتى ٨ يناير للرد.",
            )}
          </p>
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{say("Nothing to read", "Okunacak bir şey yok", "لا شيء للقراءة")}</EmptyTitle>
            <EmptyDescription>
              {say("A new case opens here.", "Yeni bir dosya açılınca burada görünür.", "تظهر الحالة الجديدة هنا.")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </SplitView>
  )
}

/** Side by side, narrow with the list, narrow with the record, and empty. */
export function SplitViewStates(asked: Asked) {
  const language = languageOf(asked)
  return (
    <InLanguage language={language}>
      <One language={language} />
      <div className="flex flex-wrap gap-10">
        <div className="w-80 max-w-full">
          <One language={language} />
        </div>
        <div className="w-80 max-w-full">
          <One language={language} first />
        </div>
      </div>
      <One language={language} isEmpty />
    </InLanguage>
  )
}

"use client"

import * as React from "react"
import { BellIcon, CircleCheckIcon, SearchIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { MessageIcon } from "@/registry/sedef/lib/more-icons"
import { Button } from "@/registry/sedef/ui/button"
import { TabBar, TabBarFrame, TabBarItem } from "@/registry/sedef/ui/tab-bar"
import { type Language, speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** The longest names there are in German. On a small phone only the open one can be written. */
const german = ["Nachrichten", "Genehmigungen", "Konto", "Benachrichtigungen", "Suche"]

function One({
  language,
  places = 3,
  names,
  className,
}: {
  language: Language
  places?: 3 | 5
  names?: string[]
  className: string
}) {
  const say = speak(language)
  const [place, setPlace] = React.useState("talks")
  const [isInside, setInside] = React.useState(false)
  const [waiting, setWaiting] = React.useState(98)
  const all = [
    { id: "talks", name: say("Talks", "Konuşmalar", "المحادثات"), icon: <MessageIcon /> },
    { id: "approvals", name: say("Approvals", "Onay bekleyenler", "الموافقات"), icon: <CircleCheckIcon /> },
    { id: "account", name: say("Account", "Hesabım", "الحساب"), icon: <UserIcon /> },
    { id: "news", name: say("News", "Bildirimler", "الإشعارات"), icon: <BellIcon /> },
    { id: "search", name: say("Search", "Arama", "البحث"), icon: <SearchIcon /> },
  ]
    .slice(0, places)
    .map((one, index) => ({ ...one, name: names?.[index] ?? one.name }))
  const count = Math.max(0, waiting)
  return (
    <TabBarFrame
      className={`overflow-clip rounded-3xl bg-card shadow-raised ${className}`}
      bar={
        <TabBar label={say("Main", "Ana menü", "القائمة الرئيسية")} hidden={isInside}>
          {all.map(({ id, name, icon }) => (
            <TabBarItem
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault()
                setPlace(id)
              }}
              current={place === id}
              icon={icon}
              count={id === "approvals" ? (count > 99 ? "99+" : count || undefined) : id === "news" ? 3 : undefined}
              countLabel={say(`${count} are waiting`, `${count} onay bekliyor`, `${count} في الانتظار`)}
            >
              {name}
            </TabBarItem>
          ))}
        </TabBar>
      }
    >
      <div className="flex flex-col items-start gap-(--space-stack) p-(--space-inset) text-sm">
        <p className="text-lg font-medium tracking-tight">{all.find(({ id }) => id === place)!.name}</p>
        <div className="flex flex-wrap gap-(--space-item)">
          <Button size="sm" variant="secondary" onClick={() => setWaiting(waiting + 1)}>
            {say("One more", "Bir tane daha", "واحد آخر")}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setWaiting(0)}>
            {say("None", "Hiçbiri", "لا شيء")}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setInside(!isInside)}>
            {isInside ? say("Back", "Geri dön", "رجوع") : say("Open a talk", "Bir konuşma aç", "افتح محادثة")}
          </Button>
        </div>
      </div>
    </TabBarFrame>
  )
}

/** The width of a phone, five places, long names on a phone and on a small one, and an open foldable, where the bar stands at the side. */
export function TabBarStates(asked: Asked) {
  const language = languageOf(asked)
  return (
    <InLanguage language={language}>
      <div className="flex flex-wrap gap-6">
        <One language={language} className="h-72 w-full max-w-90" />
        <One language={language} places={5} className="h-72 w-full max-w-90" />
        <One language={language} places={5} names={german} className="h-72 w-full max-w-97" />
        <One language={language} places={5} names={german} className="h-72 w-full max-w-80" />
      </div>
      <One language={language} places={5} className="h-104 w-full max-w-180" />
    </InLanguage>
  )
}

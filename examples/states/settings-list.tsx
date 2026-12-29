"use client"

import * as React from "react"
import { BellIcon, LaptopIcon, SunIcon } from "@/registry/sedef/lib/icons"
import { Setting, SettingOrigin, SettingsList, SettingsSection } from "@/registry/sedef/ui/settings-list"
import { Switch } from "@/registry/sedef/ui/switch"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** On a phone and on a page: links, buttons, controls, a bar, what is held and what deletes. */
export function SettingsListStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const [isOn, setOn] = React.useState(true)
  const [own, setOwn] = React.useState<boolean | undefined>(true)
  const onOff = (value?: boolean) =>
    value === undefined ? undefined : value ? say("On", "Açık", "مفعّل") : say("Off", "Kapalı", "معطّل")
  const labels = {
    decided: (setting: string, name: string) =>
      say(`${setting} was decided by ${name}`, `${setting} ayarına ${name} karar verdi`, `${setting}: قرار ${name}`),
    open: say("left open", "açık bırakıldı", "تُرك مفتوحًا"),
    follow: (value: string) => say(`Follow it again: ${value}`, `Yeniden ona uy: ${value}`, `اتبعه مجددًا: ${value}`),
    follows: say("You follow it", "Ona uyuyorsun", "أنت تتبعه"),
  }
  const org = say("Marmara Group", "Marmara Seramik Sanayi ve Ticaret A.Ş.", "مجموعة مرمرة")
  const you = say("You", "Sen", "أنت")
  const list = (
    <SettingsList>
      <SettingsSection
        title={say("Notices", "Bildirimler", "الإشعارات")}
        text={say("They come to every device.", "Giriş yaptığın bütün cihazlara gelir.", "تصل إلى كل جهاز.")}
      >
        <Setting
          media={<BellIcon />}
          title={say("When somebody asks me", "Biri bana bir şey sorduğunda haber ver", "عندما يسألني أحد")}
          text={say("At once", "Sorunun ilk cümlesiyle birlikte, hemen", "فورًا")}
          origin={
            <SettingOrigin
              levels={[
                { id: "org", name: org, value: onOff(false) },
                { id: "you", name: you, value: onOff(own) },
              ]}
              onFollow={() => setOwn(undefined)}
              labels={labels}
            />
          }
        >
          <Switch checked={own ?? false} onCheckedChange={setOwn} />
        </Setting>
        <Setting
          media={<LaptopIcon />}
          title={say("Second step", "Girişte telefondan ikinci bir onay iste", "خطوة ثانية")}
          disabled
          origin={
            <SettingOrigin
              levels={[
                { id: "org", name: org, value: onOff(true) },
                { id: "you", name: you },
              ]}
              held={{
                by: "org",
                note: say("Ada can change it.", "Bunu Ada Yılmaz değiştirebilir.", "يمكن لآدا تغييره."),
              }}
              onFollow={() => {}}
              labels={labels}
            />
          }
        >
          <Switch checked />
        </Setting>
        <Setting media={<SunIcon />} title={say("Quiet at night", "Geceleri sessiz kal", "هادئ ليلًا")}>
          <Switch checked={isOn} onCheckedChange={setOn} />
        </Setting>
      </SettingsSection>
      <SettingsSection title={say("This account", "Bu hesap", "هذا الحساب")}>
        <Setting
          title={say("Storage", "Kullanılan alan", "التخزين")}
          text={say("9.4 of 10 GB used", "10 GB alanın 9,4 GB kadarı dolu", "٩٫٤ من ١٠ غيغابايت")}
          usage={{ value: 94, label: "94%" }}
          render={<a href="#storage" />}
        />
        <Setting
          title={say("Language", "Panelin ve gönderilen e-postaların dili", "اللغة")}
          value={say("English", "Türkçe (Türkiye), İngilizce yedek", "العربية")}
          onClick={() => {}}
        />
        <Setting
          title={say("Invoices", "Faturalar", "الفواتير")}
          value={say("None yet", "Henüz yok", "لا شيء بعد")}
          onClick={() => {}}
          disabled
        />
        <Setting
          title={say("Close the account", "Hesabı kapat", "إغلاق الحساب")}
          text={say("You are asked first", "Önce sana sorulur, 30 gün içinde geri alınır", "سنسألك أولًا")}
          variant="destructive"
          onClick={() => {}}
        />
      </SettingsSection>
    </SettingsList>
  )
  return (
    <InLanguage language={language}>
      <div className="w-90 max-w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">{list}</div>
      <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">{list}</div>
    </InLanguage>
  )
}

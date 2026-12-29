"use client"

import { Password, type PasswordLabels, type PasswordRule, type PasswordRuleLabels } from "@/registry/sedef/ui/password"

const rules: PasswordRule[] = [
  { name: "12 characters", isMet: (text) => text.length >= 12 },
  { name: "A digit or a sign", isMet: (text) => /[^\p{L}\s]/u.test(text) },
  { name: "Not your name", isMet: (text) => text !== "" && !/lena|vogt/i.test(text) },
  {
    name: "No row such as 1234",
    isMet: (text) => text !== "" && !/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer)/i.test(text),
  },
]
const labels: PasswordLabels & PasswordRuleLabels = {
  show: "Show the password",
  hide: "Cover the password",
  capsLock: "Caps Lock is on",
  needs: "It needs",
  missing: (many) => `${many} still missing`,
  met: "Good. Nothing is missing",
  ruleMet: "met",
  ruleMissing: "missing",
}

/** Type in the first field, and each rule is ticked as it is met. The second one was wrong. */
export function PasswordExample() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 items-start gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised md:grid-cols-2">
      <Password label="New password" rules={rules} labels={labels} autoComplete="new-password" />
      <Password
        label="Password"
        defaultValue="not-the-right-one"
        error="That is not the password. 3 tries left"
        labels={labels}
      />
    </div>
  )
}

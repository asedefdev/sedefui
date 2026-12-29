import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "qr-code",
  title: "QR Code",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary:
    "A link for a phone, as a code to point the camera at. It says what it opens and until when, and a phone can read it in the dark too.",
  keywords: [
    "qr",
    "qrcode",
    "barcode",
    "scan",
    "camera",
    "phone",
    "pairing",
    "two-factor setup",
    "authenticator",
    "ticket",
    "mobile link",
  ],
  useWhen: [
    "Something goes on with a phone, such as signing with a finger, taking a photo or setting up the second step of a sign-in.",
    "The page is printed or stands on a screen in a hall, where nobody can press a link.",
  ],
  avoidWhen: [
    {
      when: "The page itself is open on the phone.",
      use: "Button with a link. A phone cannot point its camera at itself.",
    },
    { when: "People carry the link to a colleague.", use: "Copy Value." },
  ],
  parts: [
    {
      name: "QrCode",
      description:
        "A link for a phone, as a code to point the camera at. It says what it opens and until when, and can be read in the dark too.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: '"https://portal.example/sign/8f2c"',
      meaning:
        "A short link makes a coarse code, which is read from further away. While it is undefined, the plate waits.",
    },
    {
      prop: "until",
      value: '"2027-01-12T14:30"',
      meaning: "At this moment the code fades by itself, and the words say that it has ended.",
    },
    { prop: "onRenew", value: "async", meaning: "Offers a new code once this one has ended, and waits for it." },
  ],
  accessibility: [
    "label says what the phone opens, and is read out with the code.",
    "Offer the link itself or another way beside it, for people who cannot point a camera.",
    "The plate stays light and the code dark in every theme, because many cameras cannot read it the other way round.",
  ],
  examples: [
    {
      title: "Signing goes on with the phone",
      kind: "good",
      code: `import { LinkValue, type LinkValueProps } from "@/components/ui/copy-value"
import { QrCode } from "@/components/ui/qr-code"

const labels = {
  code: "QR code",
  making: "Making the code",
  until: (when: string) => \`Works until \${when}\`,
  ended: "This code has ended",
  renew: "New code",
}

export function SignOnPhone(props: {
  link: string
  until: string
  renew: () => Promise<void>
  linkLabels: LinkValueProps["labels"]
}) {
  return (
    <>
      <QrCode
        value={props.link}
        label="Sign the delivery on your phone"
        until={props.until}
        onRenew={props.renew}
        locale="en"
        labels={labels}
      />
      <LinkValue name="Link" value={props.link} labels={props.linkLabels} />
    </>
  )
}`,
    },
    {
      title: "A raw button for the next code",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { QrCode, type QrCodeProps } from "@/components/ui/qr-code"

export function SignOnPhone({ renew, ...props }: QrCodeProps & { renew: () => void }) {
  return (
    <>
      <QrCode {...props} />
      <button onClick={renew}>Again</button>
    </>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["qr", "time", "use-now"],
  screen: { unavailable: "Its link is made by the app and must not come from an agent." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import type { Language } from "./language"

interface Change {
  old: string
  new: string
  why: string
  source?: string
}
export interface Page {
  versions: { who: string; when: string; note: string; text: string }[]
  /** What the agent suggests at once. */
  changes: Change[]
  /** What it makes of a sentence that somebody selects. */
  asked: Change[]
  question: string
  answer: string
  asks: { id: string; ask: string; answer: string; /** It can go into the page. */ canAdd: boolean }[]
}
const en: Page = {
  versions: [
    {
      who: "nora",
      when: "Mon 10:15",
      note: "wrote the first text",
      text: `# Returns and exchanges
If you do not like what you bought, you may return it to us within 30 days. The product must be unused and in its box.

To return it, write us an email and we will get back to you.`,
    },
    {
      who: "writer",
      when: "Mon 16:40",
      note: "put the steps in order and said when the money comes",
      text: `# Returns and exchanges
If you do not like what you bought, you may return it to us within 30 days. The product must be unused and in its box.
## How do I return it?
1. Customers open the order in their account and select the product.
2. They write the code they receive on the box.
3. They leave the parcel at the nearest drop-off point.
## When do I get my money?
Once the product has been received and the necessary checks have been completed, the refund will be issued to the card used for payment within a maximum of 14 days.`,
    },
    {
      who: "tom",
      when: "Tue 09:05",
      note: "added instalments and what cannot be returned",
      text: `# Returns and exchanges
If you do not like what you bought, you may return it to us within 30 days. The product must be unused and in its box.
## How do I return it?
1. Customers open the order in their account and select the product.
2. They write the code they receive on the box.
3. They leave the parcel at the nearest drop-off point.
## When do I get my money?
Once the product has been received and the necessary checks have been completed, the refund will be issued to the card used for payment within a maximum of 14 days. For purchases by instalments, the bank may reflect the amount in instalments.
## What can I not return?
Fabrics cut to your size and personalised products cannot be returned.`,
    },
    {
      who: "writer",
      when: "Tue 14:20",
      note: "made every step speak to the reader",
      text: `# Returns and exchanges
If you do not like what you bought, you can send it back within 30 days. The product must be unused and in its box.
## How do I return it?
1. Open the order in your account and pick the product.
2. Write the code you get on the box.
3. Leave the parcel at the nearest drop-off point.
## When do I get my money?
Once the product has been received and the necessary checks have been completed, the refund will be issued to the card used for payment within a maximum of 14 days. For purchases by instalments, the bank may reflect the amount in instalments.
## What can I not return?
Fabrics cut to your size and personalised products cannot be returned.`,
    },
    {
      who: "you",
      when: "Now",
      note: "added products that arrive broken",
      text: `# Returns and exchanges
If you do not like what you bought, you can send it back within 30 days. The product must be unused and in its box.
## How do I return it?
1. Open the order in your account and pick the product.
2. Write the code you get on the box.
3. Leave the parcel at the nearest drop-off point.
## When do I get my money?
Once the product has been received and the necessary checks have been completed, the refund will be issued to the card used for payment within a maximum of 14 days. For purchases by instalments, the bank may reflect the amount in instalments.
## What can I not return?
Fabrics cut to your size and personalised products cannot be returned. A product that arrives broken needs no return code, a photo is enough.`,
    },
  ],
  changes: [
    {
      old: "If you do not like what you bought, you can send it back within 30 days.",
      new: "If you do not like what you bought, you can send it back within 14 days.",
      why: "The terms of sale say 14 days. A customer who trusts this page would be too late.",
      source: "Terms of sale, clause 4",
    },
    {
      old: "Leave the parcel at the nearest drop-off point.",
      new: "Leave the parcel at the nearest drop-off point. We pay for the shipping.",
      why: "14 of last month's 31 questions were about this, and the page had no answer.",
      source: "Customer questions, November",
    },
    {
      old: "Once the product has been received and the necessary checks have been completed, the refund will be issued to the card used for payment within a maximum of 14 days.",
      new: "Once the product is back with us, your money is on your card within 14 days.",
      why: "The rest of the page speaks to the reader. This sentence is long and sounds like a contract.",
    },
  ],
  asked: [
    {
      old: "For purchases by instalments, the bank may reflect the amount in instalments.",
      new: "If you paid by instalments, the bank may pay you back the same way.",
      why: "“Reflect the amount” is a banker's phrase. “Pay you back” is everybody's.",
    },
    {
      old: "Fabrics cut to your size and personalised products cannot be returned.",
      new: "We cannot take back what we cut to your size or made just for you.",
      why: "It sounds less harsh when it says who does what.",
    },
    {
      old: "A product that arrives broken needs no return code, a photo is enough.",
      new: "If it arrives broken, just send us a photo.",
      why: "Saying that no code is needed only makes people think of codes.",
    },
    {
      old: "The product must be unused and in its box.",
      new: "Do not use it, and keep the box.",
      why: "It says what to do, not how things must be.",
    },
  ],
  question: "Please read this page. Where will customers get stuck?",
  answer: `I read the page and left suggestions in three places. **The most important one is the time:** the page says 30 days, the terms of sale say 14.

Last month's questions point to the same places:

| Question | November |
| --- | --- |
| Who pays for the shipping? | 14 |
| When do I get my money? | 11 |
| I threw the box away, is that all right? | 6 |

The page has no answer to the third one. I can write that part if you like.
`,
  asks: [
    {
      id: "box",
      ask: "Write the part about returns without the box",
      answer: `## What if I threw the box away?
No problem. Any sturdy box will do:

- Wrap glass and ceramics **twice**.
- Write the code on the box.
- Fill the gaps with paper.
`,
      canAdd: true,
    },
    {
      id: "code",
      ask: "How do I put this on the website?",
      answer: `Two steps:

1. Publish the page as \`returns\`.
2. Add this line to the menu at the bottom:

\`\`\`html
<a href="/help/returns">
  Returns and exchanges
</a>
\`\`\`

I do not publish anything myself. That button is yours.
`,
      canAdd: false,
    },
  ],
}
const tr: Page = {
  versions: [
    {
      who: "nora",
      when: "Pzt 10.15",
      note: "ilk halini yazdı",
      text: `# İade ve değişim
Aldığınız ürünü beğenmezseniz 30 gün içinde geri gönderebilirsiniz. Ürün kullanılmamış ve kutusunda olmalı.

İade için bize e-posta yazın, size dönelim.`,
    },
    {
      who: "writer",
      when: "Pzt 16.40",
      note: "adımları sıraladı, paranın ne zaman geleceğini ekledi",
      text: `# İade ve değişim
Aldığınız ürünü beğenmezseniz 30 gün içinde geri gönderebilirsiniz. Ürün kullanılmamış ve kutusunda olmalı.
## Nasıl iade ederim?
1. Hesabınızdan siparişinizi açın ve iade edeceğiniz ürünü seçin.
2. Size gelen kodu kutunun üstüne yazın.
3. Paketi en yakın kargo noktasına bırakın.
## Param ne zaman gelir?
Ürün bize ulaştıktan sonra yapılan kontrollerin tamamlanmasının ardından ücret iadesi, ödemenin yapıldığı karta en geç 14 gün içinde gerçekleştirilir.`,
    },
    {
      who: "tom",
      when: "Sal 09.05",
      note: "taksiti ve iade edilmeyen ürünleri ekledi",
      text: `# İade ve değişim
Aldığınız ürünü beğenmezseniz 30 gün içinde geri gönderebilirsiniz. Ürün kullanılmamış ve kutusunda olmalı.
## Nasıl iade ederim?
1. Hesabınızdan siparişinizi açın ve iade edeceğiniz ürünü seçin.
2. Size gelen kodu kutunun üstüne yazın.
3. Paketi en yakın kargo noktasına bırakın.
## Param ne zaman gelir?
Ürün bize ulaştıktan sonra yapılan kontrollerin tamamlanmasının ardından ücret iadesi, ödemenin yapıldığı karta en geç 14 gün içinde gerçekleştirilir. Taksitli alışverişlerde banka tutarı kartınıza taksit taksit yansıtabilir.
## Hangi ürünler iade edilmez?
Ölçünüze göre kesilen kumaşlar ve kişiye özel ürünler iade edilmez.`,
    },
    {
      who: "writer",
      when: "Sal 14.20",
      note: "“Siz” diyen cümleleri “sen” diye konuşturdu",
      text: `# İade ve değişim
Aldığın ürünü beğenmezsen 30 gün içinde geri gönderebilirsin. Ürün kullanılmamış ve kutusunda olmalı.
## Nasıl iade ederim?
1. Hesabından siparişini aç ve iade edeceğin ürünü seç.
2. Sana gelen kodu kutunun üstüne yaz.
3. Paketi en yakın kargo noktasına bırak.
## Param ne zaman gelir?
Ürün bize ulaştıktan sonra yapılan kontrollerin tamamlanmasının ardından ücret iadesi, ödemenin yapıldığı karta en geç 14 gün içinde gerçekleştirilir. Taksitli alışverişlerde banka tutarı kartına taksit taksit yansıtabilir.
## Hangi ürünler iade edilmez?
Ölçüne göre kesilen kumaşlar ve kişiye özel ürünler iade edilmez.`,
    },
    {
      who: "you",
      when: "Şimdi",
      note: "kırık gelen ürünü ekledin",
      text: `# İade ve değişim
Aldığın ürünü beğenmezsen 30 gün içinde geri gönderebilirsin. Ürün kullanılmamış ve kutusunda olmalı.
## Nasıl iade ederim?
1. Hesabından siparişini aç ve iade edeceğin ürünü seç.
2. Sana gelen kodu kutunun üstüne yaz.
3. Paketi en yakın kargo noktasına bırak.
## Param ne zaman gelir?
Ürün bize ulaştıktan sonra yapılan kontrollerin tamamlanmasının ardından ücret iadesi, ödemenin yapıldığı karta en geç 14 gün içinde gerçekleştirilir. Taksitli alışverişlerde banka tutarı kartına taksit taksit yansıtabilir.
## Hangi ürünler iade edilmez?
Ölçüne göre kesilen kumaşlar ve kişiye özel ürünler iade edilmez. Kırık gelen ürün için iade kodu gerekmez, fotoğrafını göndermen yeter.`,
    },
  ],
  changes: [
    {
      old: "Aldığın ürünü beğenmezsen 30 gün içinde geri gönderebilirsin.",
      new: "Aldığın ürünü beğenmezsen 14 gün içinde geri gönderebilirsin.",
      why: "Satış koşullarında süre 14 gün. Müşteri bu sayfaya bakıp geç kalabilir.",
      source: "Satış koşulları, madde 4",
    },
    {
      old: "Paketi en yakın kargo noktasına bırak.",
      new: "Paketi en yakın kargo noktasına bırak. Kargo ücretini biz öderiz.",
      why: "Geçen ay gelen 31 sorunun 14'ü buydu. Cevabı bu sayfada yoktu.",
      source: "Müşteri soruları, Kasım",
    },
    {
      old: "Ürün bize ulaştıktan sonra yapılan kontrollerin tamamlanmasının ardından ücret iadesi, ödemenin yapıldığı karta en geç 14 gün içinde gerçekleştirilir.",
      new: "Ürün bize ulaştıktan sonra paran en geç 14 gün içinde kartına yatar.",
      why: "Sayfanın kalanı “sen” diye konuşuyor. Bu cümle hem uzun hem resmi.",
    },
  ],
  asked: [
    {
      old: "Taksitli alışverişlerde banka tutarı kartına taksit taksit yansıtabilir.",
      new: "Taksitle aldıysan banka parayı taksit taksit yatırabilir.",
      why: "“Yansıtabilir” bankacıların kelimesi. “Yatırabilir” herkesin.",
    },
    {
      old: "Ölçüne göre kesilen kumaşlar ve kişiye özel ürünler iade edilmez.",
      new: "Ölçüne göre kestiğimiz ya da sana özel hazırladığımız ürünü geri alamıyoruz.",
      why: "Kimin yaptığı belli olunca “edilmez” demek kadar sert durmuyor.",
    },
    {
      old: "Kırık gelen ürün için iade kodu gerekmez, fotoğrafını göndermen yeter.",
      new: "Ürün kırık geldiyse fotoğrafını göndermen yeter.",
      why: "Kodun gerekmediğini söylemek, akla kod getiriyor.",
    },
    {
      old: "Ürün kullanılmamış ve kutusunda olmalı.",
      new: "Ürünü kullanmamış ol, kutusunu da sakla.",
      why: "Ne yapacağını söylüyor, neyin nasıl olması gerektiğini değil.",
    },
  ],
  question: "Bu sayfayı bir oku. Müşteri nerede takılır?",
  answer: `Sayfayı okudum ve üç yere öneri bıraktım. **En önemlisi süre:** sayfa 30 gün diyor, satış koşulları 14.

Geçen ay gelen sorular da aynı yerleri gösteriyor:

| Soru | Kasım |
| --- | --- |
| Kargoyu kim öder? | 14 |
| Param ne zaman gelir? | 11 |
| Kutusunu attım, olur mu? | 6 |

Üçüncüsünün cevabı sayfada hiç yok. İstersen o bölümü yazarım.
`,
  asks: [
    {
      id: "box",
      ask: "Kutusuz iade bölümünü yaz",
      answer: `## Kutusunu attıysam?
Sorun değil. Ürünü sağlam bir kutuya koyman yeter:

- Cam ve seramiği **iki kat** sar.
- Kodu kutunun üstüne yaz.
- Boşluk kalırsa kâğıtla doldur.
`,
      canAdd: true,
    },
    {
      id: "code",
      ask: "Bunu siteye nasıl koyarım?",
      answer: `İki adım:

1. Sayfayı \`iade\` adıyla yayımla.
2. Alt menüye bu satırı ekle:

\`\`\`html
<a href="/yardim/iade">
  İade ve değişim
</a>
\`\`\`

Yayımlamayı ben yapmam, düğme sende.
`,
      canAdd: false,
    },
  ],
}
const ar: Page = {
  versions: [
    {
      who: "nora",
      when: "الاثنين ١٠:١٥",
      note: "كتبت النسخة الأولى",
      text: `# الإرجاع والاستبدال
إذا لم يعجبكم المنتج يمكنكم إعادته خلال ٣٠ يومًا. يجب أن يكون المنتج غير مستعمل وفي علبته.

للإرجاع راسلونا بالبريد الإلكتروني وسنرد عليكم.`,
    },
    {
      who: "writer",
      when: "الاثنين ١٦:٤٠",
      note: "رتّب الخطوات وأضاف موعد وصول المال",
      text: `# الإرجاع والاستبدال
إذا لم يعجبكم المنتج يمكنكم إعادته خلال ٣٠ يومًا. يجب أن يكون المنتج غير مستعمل وفي علبته.
## كيف أعيد المنتج؟
1. افتحوا الطلب من حسابكم واختاروا المنتج.
2. اكتبوا الرمز الذي يصلكم على العلبة.
3. سلّموا الطرد إلى أقرب نقطة شحن.
## متى يصل المال؟
بعد وصول المنتج إلينا واستكمال إجراءات الفحص اللازمة تتم إعادة المبلغ إلى البطاقة المستخدمة في الدفع خلال ١٤ يومًا كحد أقصى.`,
    },
    {
      who: "tom",
      when: "الثلاثاء ٠٩:٠٥",
      note: "أضاف التقسيط والمنتجات التي لا تُعاد",
      text: `# الإرجاع والاستبدال
إذا لم يعجبكم المنتج يمكنكم إعادته خلال ٣٠ يومًا. يجب أن يكون المنتج غير مستعمل وفي علبته.
## كيف أعيد المنتج؟
1. افتحوا الطلب من حسابكم واختاروا المنتج.
2. اكتبوا الرمز الذي يصلكم على العلبة.
3. سلّموا الطرد إلى أقرب نقطة شحن.
## متى يصل المال؟
بعد وصول المنتج إلينا واستكمال إجراءات الفحص اللازمة تتم إعادة المبلغ إلى البطاقة المستخدمة في الدفع خلال ١٤ يومًا كحد أقصى. عند الشراء بالتقسيط قد يعيد البنك المبلغ على دفعات.
## ما الذي لا يمكن إعادته؟
الأقمشة المقصوصة حسب مقاسكم والمنتجات المصنوعة لكم لا تُعاد.`,
    },
    {
      who: "writer",
      when: "الثلاثاء ١٤:٢٠",
      note: "خاطب القارئ بصيغة المفرد",
      text: `# الإرجاع والاستبدال
إذا لم يعجبك المنتج يمكنك إعادته خلال ٣٠ يومًا. يجب أن يكون المنتج غير مستعمل وفي علبته.
## كيف أعيد المنتج؟
1. افتح الطلب من حسابك واختر المنتج.
2. اكتب الرمز الذي يصلك على العلبة.
3. سلّم الطرد إلى أقرب نقطة شحن.
## متى يصل المال؟
بعد وصول المنتج إلينا واستكمال إجراءات الفحص اللازمة تتم إعادة المبلغ إلى البطاقة المستخدمة في الدفع خلال ١٤ يومًا كحد أقصى. عند الشراء بالتقسيط قد يعيد البنك المبلغ على دفعات.
## ما الذي لا يمكن إعادته؟
الأقمشة المقصوصة حسب مقاسك والمنتجات المصنوعة لك لا تُعاد.`,
    },
    {
      who: "you",
      when: "الآن",
      note: "أضفت المنتج المكسور",
      text: `# الإرجاع والاستبدال
إذا لم يعجبك المنتج يمكنك إعادته خلال ٣٠ يومًا. يجب أن يكون المنتج غير مستعمل وفي علبته.
## كيف أعيد المنتج؟
1. افتح الطلب من حسابك واختر المنتج.
2. اكتب الرمز الذي يصلك على العلبة.
3. سلّم الطرد إلى أقرب نقطة شحن.
## متى يصل المال؟
بعد وصول المنتج إلينا واستكمال إجراءات الفحص اللازمة تتم إعادة المبلغ إلى البطاقة المستخدمة في الدفع خلال ١٤ يومًا كحد أقصى. عند الشراء بالتقسيط قد يعيد البنك المبلغ على دفعات.
## ما الذي لا يمكن إعادته؟
الأقمشة المقصوصة حسب مقاسك والمنتجات المصنوعة لك لا تُعاد. إذا وصل المنتج مكسورًا فلا حاجة إلى رمز، تكفي صورته.`,
    },
  ],
  changes: [
    {
      old: "إذا لم يعجبك المنتج يمكنك إعادته خلال ٣٠ يومًا.",
      new: "إذا لم يعجبك المنتج يمكنك إعادته خلال ١٤ يومًا.",
      why: "المدة في شروط البيع ١٤ يومًا. قد يعتمد العميل على هذه الصفحة فيتأخر.",
      source: "شروط البيع، المادة ٤",
    },
    {
      old: "سلّم الطرد إلى أقرب نقطة شحن.",
      new: "سلّم الطرد إلى أقرب نقطة شحن. نحن ندفع أجرة الشحن.",
      why: "كان هذا ١٤ سؤالًا من أصل ٣١ في الشهر الماضي، ولم يكن جوابه في الصفحة.",
      source: "أسئلة العملاء، نوفمبر",
    },
    {
      old: "بعد وصول المنتج إلينا واستكمال إجراءات الفحص اللازمة تتم إعادة المبلغ إلى البطاقة المستخدمة في الدفع خلال ١٤ يومًا كحد أقصى.",
      new: "بعد وصول المنتج إلينا يصل المال إلى بطاقتك خلال ١٤ يومًا كحد أقصى.",
      why: "الجملة طويلة ورسمية، وبقية الصفحة تخاطب القارئ ببساطة.",
    },
  ],
  asked: [
    {
      old: "عند الشراء بالتقسيط قد يعيد البنك المبلغ على دفعات.",
      new: "إذا اشتريت بالتقسيط فقد يعيد البنك المال على دفعات.",
      why: "تخاطب القارئ مباشرة مثل بقية الصفحة.",
    },
    {
      old: "يجب أن يكون المنتج غير مستعمل وفي علبته.",
      new: "لا تستعمل المنتج واحتفظ بعلبته.",
      why: "تقول ما الذي يفعله القارئ.",
    },
  ],
  question: "اقرأ هذه الصفحة. أين قد يتعثر العميل؟",
  answer: `قرأت الصفحة وتركت ثلاثة اقتراحات. **أهمها المدة:** الصفحة تقول ٣٠ يومًا وشروط البيع ١٤.

وأسئلة الشهر الماضي تشير إلى المواضع نفسها:

| السؤال | نوفمبر |
| --- | --- |
| من يدفع أجرة الشحن؟ | ١٤ |
| متى يصل المال؟ | ١١ |
| رميت العلبة، هل يصح؟ | ٦ |

لا جواب للسؤال الثالث في الصفحة. أكتب هذا القسم إن أردت.
`,
  asks: [
    {
      id: "box",
      ask: "اكتب قسم الإرجاع دون علبة",
      answer: `## ماذا لو رميت العلبة؟
لا مشكلة. يكفي أن تضع المنتج في علبة متينة:

- لفّ الزجاج والخزف **مرتين**.
- اكتب الرمز على العلبة.
- املأ الفراغ بالورق.
`,
      canAdd: true,
    },
    {
      id: "code",
      ask: "كيف أضعها في الموقع؟",
      answer: `خطوتان:

1. انشر الصفحة باسم \`returns\`.
2. أضف هذا السطر إلى القائمة السفلى:

\`\`\`html
<a href="/help/returns">
  الإرجاع والاستبدال
</a>
\`\`\`

لا أنشرها بنفسي، الزر عندك.
`,
      canAdd: false,
    },
  ],
}
/** One help page of a small shop, how it came to be, and what an agent has to say about it. The same in three languages. */
export const pages: Record<Language, Page> = { en, tr, ar }

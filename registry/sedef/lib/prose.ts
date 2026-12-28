import { cn } from "cn"

/** How written words look, in an answer and in an editor. Everything is measured in the size of its text, so it follows the density. A heading says its rank in data-level. */
export const prose = cn(
  "min-w-0 [text-wrap:wrap] wrap-anywhere [&>*:first-child]:mt-0! [&>*:last-child]:mb-0! [&_:is(p,li)]:leading-[1.65]",
  "[&_p]:my-[0.7em] [&>:is(ul,ol)]:my-[0.7em] [&_:is(ul,ol)]:ps-[1.35em] [&_ul]:list-disc [&_ol]:list-decimal [&_ol:lang(ar)]:list-[arabic-indic] [&_ol:lang(fa)]:list-[persian] [&_li]:relative [&_li]:my-[0.3em] [&_li]:ps-[0.2em] [&_li::marker]:text-muted-foreground [&_li>p]:m-0",
  "[&_[data-level='1']]:mt-[1.2em] [&_[data-level='1']]:mb-[0.5em] [&_[data-level='1']]:text-[length:round(1.9em,0.5px)] [&_[data-level='1']]:leading-tight [&_[data-level='1']]:font-medium [&_[data-level='1']]:tracking-tight",
  "[&_[data-level='2']]:mt-[1.5em] [&_[data-level='2']]:mb-[0.4em] [&_[data-level='2']]:text-[length:round(1.2em,0.5px)] [&_[data-level='2']]:leading-snug [&_[data-level='2']]:font-semibold [&_[data-level='3']]:mt-[1.2em] [&_[data-level='3']]:mb-[0.3em] [&_[data-level='3']]:font-semibold",
  "[&_a]:underline [&_a]:decoration-foreground/30 [&_a]:underline-offset-3 [&_strong]:font-semibold [&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:bg-bed [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em]",
  "[&_table]:my-[0.8em] [&_table]:w-full [&_table]:table-fixed [&_table]:border-separate [&_table]:border-spacing-0 [&_table]:rounded-2xl [&_table]:bg-bed [&_table]:p-(--plate-inset) [&_:is(th,td)]:px-[calc(var(--space-inset)*0.7)] [&_:is(th,td)]:py-[0.4em] [&_:is(th,td)]:text-start [&_:is(th,td)]:align-top [&_th]:text-[0.86em] [&_th]:font-medium [&_th]:text-muted-foreground [&_td]:tabular-nums",
  "[&_pre]:my-[0.8em] [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-bed [&_pre]:p-[calc(var(--space-inset)*0.8)] [&_pre]:text-start [&_pre]:leading-relaxed [&_pre]:whitespace-pre",
  "[&_blockquote]:my-[0.8em] [&_blockquote]:rounded-2xl [&_blockquote]:bg-bed [&_blockquote]:px-[calc(var(--space-inset)*0.8)] [&_blockquote]:py-[0.7em] [&_blockquote>:first-child]:mt-0 [&_blockquote>:last-child]:mb-0 [&_hr]:my-[1.4em] [&_hr]:h-1 [&_hr]:w-10 [&_hr]:rounded-full [&_hr]:border-0 [&_hr]:bg-bed-hover",
)

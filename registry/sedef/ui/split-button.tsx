"use client"

import { cn } from "cn"

import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"

/** One way to do it. */
interface SplitButtonOption {
  value: string
  /** What the button says then, such as "Approve and pay today". */
  label: string
  /** What happens then, in a few words. */
  note?: string
  disabled?: boolean
}

type SplitButtonProps = {
  options: readonly SplitButtonOption[]
  /** The way the button does it now. */
  value: string
  /** Another way was chosen. Nothing has happened yet. */
  onValueChange: (value: string) => void
  /** The button was pressed. */
  onAction: (value: string) => void
  /** Names the button that opens the menu, such as "Other ways to approve". */
  menuLabel: string
  variant?: "default" | "outline"
  /** The action is running. Neither half can be pressed, and both keep their size. */
  pending?: boolean
  disabled?: boolean
  className?: string
}

/** One action that can be done in a few ways. The menu only changes what the button says. Nothing happens until the button is pressed. */
function SplitButton({
  options,
  value,
  onValueChange,
  onAction,
  menuLabel,
  variant = "default",
  pending = false,
  disabled,
  className,
}: SplitButtonProps) {
  return (
    <div role="group" data-slot="split-button" className={cn("inline-flex max-w-full min-w-0 gap-0.5", className)}>
      <Button
        variant={variant}
        pending={pending}
        disabled={disabled}
        onClick={() => onAction(value)}
        className="min-w-0 shrink rounded-e-sm"
      >
        {/* As wide as the longest of them, so choosing another way moves nothing. */}
        <span className="grid min-w-0 *:col-start-1 *:row-start-1">
          {options.map((one) => (
            <span
              key={one.value}
              aria-hidden={one.value !== value}
              data-on={one.value === value ? "" : undefined}
              className="truncate opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
            >
              {one.label}
            </span>
          ))}
        </span>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={disabled || pending}
          render={<Button variant={variant} size="icon" aria-label={menuLabel} className="group/way rounded-s-sm" />}
        >
          <ChevronDownIcon className="transition-transform duration-200 group-data-popup-open/way:rotate-180 motion-reduce:transition-none" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuRadioGroup value={value} onValueChange={(next) => onValueChange(next as string)}>
            {options.map((one) => (
              <DropdownMenuRadioItem key={one.value} value={one.value} closeOnClick disabled={one.disabled}>
                <span className="min-w-0">
                  <span className="block font-medium">{one.label}</span>
                  {one.note && <span className="block text-xs text-pretty text-muted-foreground">{one.note}</span>}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export { SplitButton, type SplitButtonOption, type SplitButtonProps }

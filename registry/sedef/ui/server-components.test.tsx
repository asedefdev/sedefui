import * as React from "react"
import { expect, test } from "vitest"
import { render } from "vitest-browser-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./avatar"
import { Badge } from "./badge"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb"
import { Button } from "./button"
import { Checkbox } from "./checkbox"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "./combobox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "./empty"
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from "./field"
import { Input } from "./input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./pagination"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"
import { Skeleton } from "./skeleton"
import { Stepper, StepperDescription, StepperItem, StepperTitle } from "./stepper"
import { Switch } from "./switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"
import { Textarea } from "./textarea"

type AnyElement = React.ReactElement<Record<string, unknown>>
/** Every element a component returns, including those in children and render. */
function* elementsIn(node: unknown): Generator<AnyElement> {
  if (Array.isArray(node)) for (const child of node) yield* elementsIn(child)
  if (!React.isValidElement(node)) return
  const element = node as AnyElement
  yield element
  yield* elementsIn(element.props.children)
  yield* elementsIn(element.props.render)
}

/**
 * These call a hook that also works on the server, so they need a real render here.
 * Base UI's useRender calls one in the browser and none on the server. StepperItem calls useId.
 * SegmentedControl measures its names, so its file says "use client".
 */
const usesRender = new Set([
  "BreadcrumbLink",
  "EmptyTitle",
  "PaginationLink",
  "StepperItem",
  "Combobox",
  "Select",
  "SelectTrigger",
  "SegmentedControl",
  "SegmentedControlItem",
])

/** Their files say "use client", because Combobox listens to its own list, or because a ref makes them change size or text smoothly, lets them follow the density of their trigger, moves their plate, or makes them glass. */
const usesRef = new Map(
  Object.entries({
    Accordion: "accordion",
    PaginationContent: "pagination",
    Stepper: "stepper",
    Combobox: "combobox",
    ComboboxContent: "combobox",
    DropdownMenuContent: "dropdown-menu",
    DropdownMenuSubContent: "dropdown-menu",
    Field: "field",
    FieldChoices: "field",
    FieldError: "field",
    FieldItem: "field",
    ComboboxList: "combobox",
    SegmentedControl: "segmented-control",
    TabsList: "tabs",
    PopoverContent: "popover",
    SelectContent: "select",
    SelectValue: "select",
    SheetContent: "sheet",
    Switch: "switch",
    Tabs: "tabs",
  }),
)
const files = import.meta.glob<string>("./*.tsx", { query: "?raw", import: "default" })
test.each([...usesRef])("%s is a Client Component", async (_, file) => {
  expect(await files[`./${file}.tsx`]!()).toMatch(/^"use client"/)
})

// The other components carry no "use client". React Server Components may only pass
// serializable props to Base UI, so a function className would crash the page.
test.each(
  Object.entries({
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarImage,
    Badge,
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
    Button,
    Checkbox,
    Combobox,
    ComboboxCollection,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
    ComboboxSeparator,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyTitle,
    Field,
    FieldDescription,
    FieldLabel,
    FieldLegend,
    FieldSet,
    Input,
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
    RadioGroup,
    RadioGroupItem,
    SegmentedControl,
    SegmentedControlItem,
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    Sheet,
    SheetBody,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    Skeleton,
    Stepper,
    StepperDescription,
    StepperItem,
    StepperTitle,
    Switch,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Textarea,
  }),
)("%s passes no functions to the client", async (name, Component: React.FC<never>) => {
  let element: React.ReactNode
  const call = () => {
    element = (Component as (props: object) => React.ReactNode)({ className: "custom" })
    return null
  }
  if (usesRender.has(name)) await render(React.createElement(call))
  else call()
  const inside = [...elementsIn(element)]
  expect(
    inside.flatMap(({ props }) =>
      Object.entries(props).filter(
        ([prop, value]) =>
          typeof value === "function" && !((prop === "ref" && usesRef.has(name)) || name === "Combobox"),
      ),
    ),
  ).toEqual([])
  expect(inside.filter(({ props }) => String(props.className).includes("custom"))).toHaveLength(1)
})

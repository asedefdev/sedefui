import { Badge } from "@/registry/sedef/ui/badge"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/sedef/ui/table"

const invoices = [
  { customer: "Marmara Seramik", status: "Paid", variant: "success", amount: "1,240.00" },
  { customer: "Ege Mermer", status: "Overdue", variant: "destructive", amount: "18,100.50" },
  { customer: "Kapadokya Turizm", status: "Due soon", variant: "warning", amount: "960.00" },
] as const

export function TableExample() {
  return (
    <div className="w-full rounded-2xl bg-card p-2 shadow-raised">
      <Table>
        <TableCaption className="sr-only">Invoices of December</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map(({ customer, status, variant, amount }) => (
            <TableRow key={customer} selected={status === "Overdue"}>
              <TableCell>{customer}</TableCell>
              <TableCell>
                <Badge variant={variant}>{status}</Badge>
              </TableCell>
              <TableCell numeric>{amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell numeric>20,300.50</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

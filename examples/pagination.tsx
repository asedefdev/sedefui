"use client"

import * as React from "react"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationTrack,
} from "@/registry/sedef/ui/pagination"

const few = 5
const many = 84

export function PaginationExample() {
  const [page, setPage] = React.useState(2)
  const [far, setFar] = React.useState(3)
  return (
    <div className="flex w-full max-w-lg flex-col gap-8">
      <Pagination aria-label="Pages of members">
        <PaginationPrevious onClick={page > 1 ? () => setPage(page - 1) : undefined}>Previous</PaginationPrevious>
        <PaginationContent>
          {Array.from({ length: few }, (_, index) => index + 1).map((one) => (
            <PaginationItem key={one}>
              <PaginationLink isActive={one === page} aria-label={`Page ${one}`} onClick={() => setPage(one)}>
                {one}
              </PaginationLink>
            </PaginationItem>
          ))}
        </PaginationContent>
        <PaginationNext onClick={page < few ? () => setPage(page + 1) : undefined}>Next</PaginationNext>
      </Pagination>
      <Pagination aria-label="Pages of invoices">
        <PaginationPrevious onClick={far > 1 ? () => setFar(far - 1) : undefined}>Previous</PaginationPrevious>
        <PaginationTrack aria-label="Page" page={far} total={many} onPageChange={setFar} />
        <PaginationNext onClick={far < many ? () => setFar(far + 1) : undefined}>Next</PaginationNext>
      </Pagination>
    </div>
  )
}

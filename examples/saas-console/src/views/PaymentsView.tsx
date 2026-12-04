import { useMemo, useRef, useState } from "react";
import type { Payment, PaymentStatus } from "../data";
import { formatUsd } from "../data";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { PaymentStatusBadge } from "../components/StatusBadge";

const PAGE_SIZE = 10;

type TabValue = "all" | PaymentStatus;

const TABS: Array<{ value: TabValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "failed", label: "Failed" },
  { value: "retrying", label: "Retrying" },
  { value: "recovered", label: "Recovered" },
  { value: "written-off", label: "Written off" },
];

export function PaymentsView({
  payments,
  refreshing,
  onRefresh,
  onRetry,
  onRetryAll,
  onWriteOff,
}: {
  payments: Payment[];
  refreshing: boolean;
  onRefresh: () => void;
  onRetry: (paymentId: string) => void;
  onRetryAll: (paymentIds: string[]) => void;
  onWriteOff: (paymentId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabValue>("all");
  const [page, setPage] = useState(1);
  const [detailsPayment, setDetailsPayment] = useState<Payment | null>(null);
  const [writeOffPayment, setWriteOffPayment] = useState<Payment | null>(null);
  const rowActionRefs = useRef(new Map<string, HTMLButtonElement>());

  /* Focus return: the dialogs open from a dropdown-menu item, which
     unmounts when the menu closes, so the primitive has no trigger to
     return focus to. Return focus to the row's actions button instead,
     deferred one tick so it runs after the primitive's own restore. */
  const returnFocusToRow = (paymentId: string | undefined) => {
    if (!paymentId) return;
    window.setTimeout(() => rowActionRefs.current.get(paymentId)?.focus(), 0);
  };

  const counts: Record<TabValue, number> = useMemo(() => {
    const count = (status: PaymentStatus) => payments.filter((p) => p.status === status).length;
    return {
      all: payments.length,
      failed: count("failed"),
      retrying: count("retrying"),
      recovered: count("recovered"),
      "written-off": count("written-off"),
    };
  }, [payments]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (tab !== "all" && p.status !== tab) return false;
      if (!query) return true;
      return (
        p.id.toLowerCase().includes(query) ||
        p.customer.name.toLowerCase().includes(query) ||
        p.customer.email.toLowerCase().includes(query) ||
        p.failure.code.toLowerCase().includes(query)
      );
    });
  }, [payments, tab, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const failedOnPage = filtered.filter((p) => p.status === "failed");

  const clearFilters = () => {
    setSearch("");
    setTab("all");
    setPage(1);
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold leading-7">Payments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {counts.failed} failed of {counts.all} payments · {counts.recovered} recovered ·{" "}
            {counts["written-off"]} written off
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onRefresh} disabled={refreshing}>
            Refresh
          </Button>
          <Button
            onClick={() => onRetryAll(failedOnPage.map((p) => p.id))}
            disabled={failedOnPage.length === 0 || refreshing}
          >
            Retry all failed ({failedOnPage.length})
          </Button>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabValue);
          setPage(1);
        }}
      >
        <TabsList aria-label="Filter payments by status">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label} ({counts[t.value]})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex items-center gap-2">
        <label htmlFor="payment-search" className="sr-only">
          Search payments
        </label>
        <Input
          id="payment-search"
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search payments"
          aria-label="Search payments"
          className="w-64"
        />
        {filtered.length !== payments.length && (
          <span className="text-sm text-muted-foreground">
            {filtered.length} of {payments.length} shown
          </span>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Payment</TableHead>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col" className="text-right">
                Amount
              </TableHead>
              <TableHead scope="col">Failure reason</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {refreshing ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  <TableCell>
                    <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="ml-auto h-4 w-16 animate-pulse rounded-md bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-12 animate-pulse rounded-md bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : pageRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <p className="text-sm font-medium">
                    {search.trim()
                      ? `No results for "${search.trim()}".`
                      : "No payments with this status."}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Try a different search, or clear the filters to see all payments.
                  </p>
                  <Button variant="link" size="sm" onClick={clearFilters} className="mt-2">
                    Clear filters
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="h-12">
                    <p className="font-mono text-xs">{payment.id}</p>
                    <p className="text-xs text-muted-foreground">{payment.failedAt}</p>
                  </TableCell>
                  <TableCell className="h-12">
                    <p className="font-medium">{payment.customer.name}</p>
                    <p className="text-xs text-muted-foreground">{payment.customer.email}</p>
                  </TableCell>
                  <TableCell className="h-12 text-right tabular-nums">
                    <p className="font-medium">{formatUsd(payment.amountCents)}</p>
                    <p className="text-xs text-muted-foreground">
                      {payment.method.brand} •• {payment.method.last4}
                    </p>
                  </TableCell>
                  <TableCell className="h-12 max-w-56">
                    <p className="truncate font-mono text-xs">{payment.failure.code}</p>
                    <p className="truncate text-xs text-muted-foreground">{payment.failure.message}</p>
                  </TableCell>
                  <TableCell className="h-12">
                    <PaymentStatusBadge status={payment.status} />
                  </TableCell>
                  <TableCell className="h-12 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {payment.status === "failed" && (
                        <Button variant="link" size="sm" onClick={() => onRetry(payment.id)}>
                          Retry
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${payment.id}`}
                            ref={(el) => {
                              if (el) rowActionRefs.current.set(payment.id, el);
                              else rowActionRefs.current.delete(payment.id);
                            }}
                          >
                            <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="1" />
                              <circle cx="12" cy="5" r="1" />
                              <circle cx="12" cy="19" r="1" />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => setDetailsPayment(payment)}>
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setWriteOffPayment(payment)}
                            disabled={payment.status === "recovered" || payment.status === "written-off"}
                            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          >
                            Write off
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-3 text-sm text-muted-foreground">
        <span>
          {filtered.length === 0
            ? "0 results"
            : `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={safePage <= 1}
          onClick={() => setPage(safePage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={safePage >= pageCount}
          onClick={() => setPage(safePage + 1)}
        >
          Next
        </Button>
      </div>

      {/* Payment details dialog */}
      <Dialog
        open={detailsPayment !== null}
        onOpenChange={(open) => {
          if (!open) {
            returnFocusToRow(detailsPayment?.id);
            setDetailsPayment(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment {detailsPayment?.id}</DialogTitle>
            <DialogDescription>
              Full record for this failed payment. Retry outcome rule: a retry of an
              insufficient_funds failure fails again; every other failure code recovers
              on retry.
            </DialogDescription>
          </DialogHeader>
          {detailsPayment && (
            <dl className="grid gap-3 border-t pt-4">
              <div className="grid grid-cols-2 gap-4">
                <dt className="text-sm font-medium">Customer</dt>
                <dd className="text-sm">
                  {detailsPayment.customer.name}
                  <span className="block text-xs text-muted-foreground">{detailsPayment.customer.email}</span>
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t pt-3">
                <dt className="text-sm font-medium">Amount</dt>
                <dd className="text-sm tabular-nums">
                  {formatUsd(detailsPayment.amountCents)}
                  <span className="block text-xs text-muted-foreground">
                    {detailsPayment.method.brand} •• {detailsPayment.method.last4}
                  </span>
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t pt-3">
                <dt className="text-sm font-medium">Failure</dt>
                <dd className="text-sm">
                  <span className="font-mono text-xs">{detailsPayment.failure.code}</span>
                  <span className="block text-xs text-muted-foreground">{detailsPayment.failure.message}</span>
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t pt-3">
                <dt className="text-sm font-medium">Failed at</dt>
                <dd className="text-sm tabular-nums">{detailsPayment.failedAt}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t pt-3">
                <dt className="text-sm font-medium">Attempts</dt>
                <dd className="text-sm tabular-nums">{detailsPayment.attempts}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t pt-3">
                <dt className="text-sm font-medium">Status</dt>
                <dd>
                  <PaymentStatusBadge status={detailsPayment.status} />
                </dd>
              </div>
            </dl>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
            {detailsPayment?.status === "failed" && (
              <Button
                onClick={() => {
                  onRetry(detailsPayment.id);
                  setDetailsPayment(null);
                }}
              >
                Retry this payment
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Write-off confirmation dialog */}
      <Dialog
        open={writeOffPayment !== null}
        onOpenChange={(open) => {
          if (!open) {
            returnFocusToRow(writeOffPayment?.id);
            setWriteOffPayment(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Write off {writeOffPayment?.id}?</DialogTitle>
            <DialogDescription>
              {writeOffPayment &&
                `${formatUsd(writeOffPayment.amountCents)} from ${writeOffPayment.customer.name} will be marked written off. The payment stays in the list for the record, and it can no longer be retried.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (writeOffPayment) onWriteOff(writeOffPayment.id);
                setWriteOffPayment(null);
              }}
            >
              Write off
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

import { useMemo, useState } from "react";
import type { Payment, RetryAttempt, RetryStatus } from "../data";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { RetryStatusBadge } from "../components/StatusBadge";

const PAGE_SIZE = 10;

type FilterValue = "all" | RetryStatus;

export function RetriesView({
  retries,
  paymentsById,
  onRunNow,
  onRunAllDue,
}: {
  retries: RetryAttempt[];
  paymentsById: Map<string, Payment>;
  onRunNow: (attemptId: string) => void;
  onRunAllDue: () => void;
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const count = (status: RetryStatus) => retries.filter((r) => r.status === status).length;
    return {
      scheduled: count("scheduled"),
      running: count("running"),
      succeeded: count("succeeded"),
      failed: count("failed"),
    };
  }, [retries]);

  const filtered = useMemo(
    () => (filter === "all" ? retries : retries.filter((r) => r.status === filter)),
    [retries, filter],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const dueCount = retries.filter(
    (r) => r.status === "scheduled" && paymentsById.get(r.paymentId)?.status === "failed",
  ).length;

  const canRun = (attempt: RetryAttempt) => {
    const payment = paymentsById.get(attempt.paymentId);
    return (
      (attempt.status === "scheduled" || attempt.status === "failed") &&
      payment?.status === "failed"
    );
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold leading-7">Retries</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {counts.scheduled} scheduled · {counts.running} running · {counts.succeeded}{" "}
            succeeded · {counts.failed} failed
          </p>
        </div>
        <Button onClick={onRunAllDue} disabled={dueCount === 0}>
          Run all due ({dueCount})
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="retry-status-filter" className="text-sm font-medium">
          Status
        </label>
        <Select
          value={filter}
          onValueChange={(value) => {
            setFilter(value as FilterValue);
            setPage(1);
          }}
        >
          <SelectTrigger id="retry-status-filter" className="w-48">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses ({retries.length})</SelectItem>
            <SelectItem value="scheduled">Scheduled ({counts.scheduled})</SelectItem>
            <SelectItem value="running">Running ({counts.running})</SelectItem>
            <SelectItem value="succeeded">Succeeded ({counts.succeeded})</SelectItem>
            <SelectItem value="failed">Failed ({counts.failed})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Retry</TableHead>
              <TableHead scope="col">Payment</TableHead>
              <TableHead scope="col" className="text-right">
                Attempts
              </TableHead>
              <TableHead scope="col">Next action</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <p className="text-sm font-medium">No retries with this status.</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Change the status filter to see the rest of the queue.
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setFilter("all");
                      setPage(1);
                    }}
                  >
                    Show all retries
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map((attempt) => {
                const payment = paymentsById.get(attempt.paymentId);
                const runnable = canRun(attempt);
                return (
                  <TableRow key={attempt.id}>
                    <TableCell>
                      <p className="font-mono text-xs">{attempt.id}</p>
                      <p className="text-xs text-muted-foreground">{attempt.scheduledAt}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-mono text-xs">{attempt.paymentId}</p>
                      <p className="text-xs text-muted-foreground">
                        {payment ? payment.customer.name : "Payment not found"}
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{attempt.attempts}</TableCell>
                    <TableCell>{attempt.nextAction}</TableCell>
                    <TableCell>
                      <RetryStatusBadge status={attempt.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!runnable}
                        onClick={() => onRunNow(attempt.id)}
                      >
                        Run now
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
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
    </div>
  );
}

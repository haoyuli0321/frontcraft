import type { PaymentStatus, RetryStatus } from "../data";
import { paymentStatusLabel, retryStatusLabel } from "../data";
import { Badge } from "./ui/badge";

/* Status is always text + colour, never colour alone. */
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  switch (status) {
    case "failed":
      return <Badge variant="destructive">{paymentStatusLabel(status)}</Badge>;
    case "retrying":
      return <Badge variant="warning">{paymentStatusLabel(status)}</Badge>;
    case "recovered":
      return <Badge variant="success">{paymentStatusLabel(status)}</Badge>;
    case "written-off":
      return <Badge variant="neutral">{paymentStatusLabel(status)}</Badge>;
  }
}

export function RetryStatusBadge({ status }: { status: RetryStatus }) {
  switch (status) {
    case "scheduled":
      return <Badge variant="neutral">{retryStatusLabel(status)}</Badge>;
    case "running":
      return <Badge variant="warning">{retryStatusLabel(status)}</Badge>;
    case "succeeded":
      return <Badge variant="success">{retryStatusLabel(status)}</Badge>;
    case "failed":
      return <Badge variant="destructive">{retryStatusLabel(status)}</Badge>;
  }
}

/* Data model — Ledgerline demo dataset.
 *
 * Plan: one fictional payments product ("Ledgerline") with its own demo
 * dataset, written for this console. No real people, no real transactions,
 * no claims about the real world. All names use example.com addresses and
 * all ids, amounts and timestamps are invented for the demo.
 *
 * Payment fields (exactly these):
 *   id            "pay_..." stable id, shown in mono
 *   customer      { name, email }
 *   amountCents   integer cents; rendered as USD, right-aligned, tabular-nums
 *   method        { brand: "Visa" | "Mastercard" | "Amex", last4: string }
 *   failure       { code, message } — code is the gateway code, message is the
 *                 human-readable text shown to ops staff
 *   failedAt      "YYYY-MM-DD HH:MM" (UTC), one fixed format per table
 *   status        "failed" | "retrying" | "recovered" | "written-off"
 *   attempts      number of charge attempts so far (failed rows: 1-3,
 *                 recovered rows: 1-2, written-off rows: 3)
 *
 * RetryAttempt fields:
 *   id, paymentId, scheduledAt ("YYYY-MM-DD HH:MM"), attempts,
 *   nextAction (human text, e.g. "Retry charge"), status
 *   ("scheduled" | "running" | "succeeded" | "failed")
 *
 * Retry outcome rule (deterministic, so ops can reason about it):
 *   a retry of a payment whose failure code is "insufficient_funds" fails
 *   again (the balance has not changed); every other code recovers on
 *   retry. The rule is shown in the payment details dialog.
 *
 * Settings (persisted to localStorage under "ledgerline-settings"):
 *   emailNotifications, slackNotifications, maxAttempts (1-5),
 *   backoff ("fixed" | "exponential").
 */

export type PaymentStatus = "failed" | "retrying" | "recovered" | "written-off";
export type RetryStatus = "scheduled" | "running" | "succeeded" | "failed";

export interface Payment {
  id: string;
  customer: { name: string; email: string };
  amountCents: number;
  method: { brand: "Visa" | "Mastercard" | "Amex"; last4: string };
  failure: { code: string; message: string };
  failedAt: string;
  status: PaymentStatus;
  attempts: number;
}

export interface RetryAttempt {
  id: string;
  paymentId: string;
  scheduledAt: string;
  attempts: number;
  nextAction: string;
  status: RetryStatus;
}

export interface RetrySettings {
  emailNotifications: boolean;
  slackNotifications: boolean;
  maxAttempts: number;
  backoff: "fixed" | "exponential";
}

export const DEFAULT_SETTINGS: RetrySettings = {
  emailNotifications: true,
  slackNotifications: false,
  maxAttempts: 3,
  backoff: "exponential",
};

export const SETTINGS_KEY = "ledgerline-settings";

const FAILURE_REASONS: Array<{ code: string; message: string }> = [
  { code: "insufficient_funds", message: "Insufficient funds in the customer account." },
  { code: "card_declined", message: "Card declined by the issuing bank." },
  { code: "do_not_honor", message: "Issuing bank did not honour the charge." },
  { code: "expired_card", message: "Card expired before the charge date." },
  { code: "processing_error", message: "Gateway processing error, no bank response." },
];

const CUSTOMERS: Array<{ name: string; email: string }> = [
  { name: "Clara Jensen", email: "clara.jensen@example.com" },
  { name: "Tom Adeyemi", email: "tom.adeyemi@example.com" },
  { name: "Divya Nair", email: "divya.nair@example.com" },
  { name: "Leo Martins", email: "leo.martins@example.com" },
  { name: "Sofia Rossi", email: "sofia.rossi@example.com" },
  { name: "Dan Kim", email: "dan.kim@example.com" },
  { name: "Fatima Bello", email: "fatima.bello@example.com" },
  { name: "Noah Berg", email: "noah.berg@example.com" },
  { name: "Emma Silva", email: "emma.silva@example.com" },
  { name: "Omar Haddad", email: "omar.haddad@example.com" },
  { name: "Lena Fischer", email: "lena.fischer@example.com" },
  { name: "Chris Doyle", email: "chris.doyle@example.com" },
  { name: "Yuki Tanaka", email: "yuki.tanaka@example.com" },
  { name: "Ana Petrova", email: "ana.petrova@example.com" },
  { name: "Sam Whitfield", email: "sam.whitfield@example.com" },
  { name: "Elin Lindqvist", email: "elin.lindqvist@example.com" },
  { name: "Felix Grant", email: "felix.grant@example.com" },
  { name: "Rosa Almeida", email: "rosa.almeida@example.com" },
  { name: "Jack Moran", email: "jack.moran@example.com" },
  { name: "Ivy Chen", email: "ivy.chen@example.com" },
  { name: "Owen Park", email: "owen.park@example.com" },
  { name: "Mia Kowalski", email: "mia.kowalski@example.com" },
  { name: "Ethan Roy", email: "ethan.roy@example.com" },
  { name: "Zoe Lambert", email: "zoe.lambert@example.com" },
  { name: "Lucas Meyer", email: "lucas.meyer@example.com" },
];

const METHODS: Array<{ brand: "Visa" | "Mastercard" | "Amex"; last4: string }> = [
  { brand: "Visa", last4: "4242" },
  { brand: "Mastercard", last4: "5555" },
  { brand: "Amex", last4: "0005" },
  { brand: "Visa", last4: "1881" },
  { brand: "Mastercard", last4: "4444" },
];

/* Seed rows, newest first. Amounts are demo values in cents. failedAt runs
   2026-12-01 to 2026-12-04. Statuses: 19 failed, 4 recovered, 2 written-off. */
const SEED: Array<{
  amountCents: number;
  reason: number;
  method: number;
  failedAt: string;
  status: PaymentStatus;
  attempts: number;
}> = [
  { amountCents: 4999, reason: 0, method: 0, failedAt: "2026-12-04 14:52", status: "failed", attempts: 1 },
  { amountCents: 12900, reason: 1, method: 1, failedAt: "2026-12-04 13:20", status: "failed", attempts: 2 },
  { amountCents: 2400, reason: 4, method: 2, failedAt: "2026-12-04 11:47", status: "failed", attempts: 1 },
  { amountCents: 8999, reason: 2, method: 0, failedAt: "2026-12-04 09:05", status: "failed", attempts: 3 },
  { amountCents: 15500, reason: 3, method: 3, failedAt: "2026-12-04 08:31", status: "failed", attempts: 1 },
  { amountCents: 3200, reason: 1, method: 1, failedAt: "2026-12-03 17:44", status: "failed", attempts: 2 },
  { amountCents: 7499, reason: 0, method: 4, failedAt: "2026-12-03 16:12", status: "failed", attempts: 2 },
  { amountCents: 21000, reason: 2, method: 0, failedAt: "2026-12-03 15:03", status: "failed", attempts: 1 },
  { amountCents: 1800, reason: 4, method: 2, failedAt: "2026-12-03 12:58", status: "failed", attempts: 1 },
  { amountCents: 6400, reason: 1, method: 3, failedAt: "2026-12-03 10:21", status: "failed", attempts: 3 },
  { amountCents: 9900, reason: 0, method: 1, failedAt: "2026-12-03 09:14", status: "failed", attempts: 1 },
  { amountCents: 4500, reason: 3, method: 0, failedAt: "2026-12-02 18:37", status: "failed", attempts: 2 },
  { amountCents: 11200, reason: 1, method: 4, failedAt: "2026-12-02 16:49", status: "failed", attempts: 1 },
  { amountCents: 2750, reason: 4, method: 2, failedAt: "2026-12-02 14:26", status: "failed", attempts: 2 },
  { amountCents: 19800, reason: 2, method: 1, failedAt: "2026-12-02 11:02", status: "failed", attempts: 1 },
  { amountCents: 5600, reason: 0, method: 0, failedAt: "2026-12-02 09:40", status: "failed", attempts: 3 },
  { amountCents: 8300, reason: 1, method: 3, failedAt: "2026-12-01 17:15", status: "failed", attempts: 1 },
  { amountCents: 3900, reason: 3, method: 4, failedAt: "2026-12-01 15:50", status: "failed", attempts: 2 },
  { amountCents: 14600, reason: 4, method: 1, failedAt: "2026-12-01 13:08", status: "failed", attempts: 1 },
  { amountCents: 7200, reason: 1, method: 0, failedAt: "2026-12-01 11:33", status: "recovered", attempts: 2 },
  { amountCents: 10500, reason: 0, method: 2, failedAt: "2026-12-01 10:19", status: "recovered", attempts: 1 },
  { amountCents: 2900, reason: 4, method: 3, failedAt: "2026-12-01 09:47", status: "recovered", attempts: 2 },
  { amountCents: 17400, reason: 2, method: 1, failedAt: "2026-12-01 08:55", status: "recovered", attempts: 1 },
  { amountCents: 6800, reason: 0, method: 4, failedAt: "2026-12-01 08:12", status: "written-off", attempts: 3 },
  { amountCents: 9300, reason: 1, method: 0, failedAt: "2026-12-01 07:26", status: "written-off", attempts: 3 },
];

export function seedPayments(): Payment[] {
  return SEED.map((row, i) => ({
    id: `pay_${String(1042 + i).padStart(4, "0")}`,
    customer: CUSTOMERS[i],
    amountCents: row.amountCents,
    method: METHODS[row.method],
    failure: FAILURE_REASONS[row.reason],
    failedAt: row.failedAt,
    status: row.status,
    attempts: row.attempts,
  }));
}

/* Seeded retry queue: one attempt per payment that has been retried before,
   plus two scheduled attempts for the two oldest failed payments. */
export function seedRetries(payments: Payment[]): RetryAttempt[] {
  const rows: RetryAttempt[] = [
    { id: "rt_301", paymentId: "pay_1044", scheduledAt: "2026-12-04 15:00", attempts: 1, nextAction: "Retry charge", status: "scheduled" },
    { id: "rt_302", paymentId: "pay_1047", scheduledAt: "2026-12-04 15:30", attempts: 2, nextAction: "Retry charge", status: "scheduled" },
    { id: "rt_303", paymentId: "pay_1050", scheduledAt: "2026-12-04 14:00", attempts: 1, nextAction: "Retry charge", status: "failed" },
    { id: "rt_304", paymentId: "pay_1055", scheduledAt: "2026-12-04 13:00", attempts: 2, nextAction: "Retry charge", status: "failed" },
    { id: "rt_305", paymentId: "pay_1061", scheduledAt: "2026-12-04 12:00", attempts: 2, nextAction: "Retry charge", status: "succeeded" },
    { id: "rt_306", paymentId: "pay_1062", scheduledAt: "2026-12-04 11:00", attempts: 1, nextAction: "Retry charge", status: "succeeded" },
    { id: "rt_307", paymentId: "pay_1063", scheduledAt: "2026-12-04 10:00", attempts: 2, nextAction: "Retry charge", status: "succeeded" },
    { id: "rt_308", paymentId: "pay_1065", scheduledAt: "2026-12-04 09:00", attempts: 3, nextAction: "Write off", status: "failed" },
  ];
  // Keep only attempts whose payment exists in the seed (guard against drift).
  const ids = new Set(payments.map((p) => p.id));
  return rows.filter((r) => ids.has(r.paymentId));
}

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function paymentStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case "failed":
      return "Failed";
    case "retrying":
      return "Retrying";
    case "recovered":
      return "Recovered";
    case "written-off":
      return "Written off";
  }
}

export function retryStatusLabel(status: RetryStatus): string {
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "running":
      return "Running";
    case "succeeded":
      return "Succeeded";
    case "failed":
      return "Failed";
  }
}

/** Deterministic retry outcome: insufficient_funds fails again, all other
 * codes recover. Shown to ops in the payment details dialog. */
export function retryRecovers(payment: Payment): boolean {
  return payment.failure.code !== "insufficient_funds";
}

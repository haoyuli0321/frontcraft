import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Shell, type View } from "./components/Shell";
import { ToastRegion, type ToastItem } from "./components/Toast";
import { PaymentsView } from "./views/PaymentsView";
import { RetriesView } from "./views/RetriesView";
import { SettingsView } from "./views/SettingsView";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  formatUsd,
  retryRecovers,
  seedPayments,
  seedRetries,
} from "./data";
import type { Payment, RetryAttempt, RetrySettings } from "./data";

function loadSettings(): RetrySettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_SETTINGS;
    const p = parsed as Partial<RetrySettings>;
    return {
      emailNotifications: typeof p.emailNotifications === "boolean" ? p.emailNotifications : DEFAULT_SETTINGS.emailNotifications,
      slackNotifications: typeof p.slackNotifications === "boolean" ? p.slackNotifications : DEFAULT_SETTINGS.slackNotifications,
      maxAttempts:
        typeof p.maxAttempts === "number" && Number.isInteger(p.maxAttempts) && p.maxAttempts >= 1 && p.maxAttempts <= 5
          ? p.maxAttempts
          : DEFAULT_SETTINGS.maxAttempts,
      backoff: p.backoff === "fixed" || p.backoff === "exponential" ? p.backoff : DEFAULT_SETTINGS.backoff,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function formatNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function App() {
  const [view, setView] = useState<View>("payments");
  const [payments, setPayments] = useState<Payment[]>(() => seedPayments());
  const [retries, setRetries] = useState<RetryAttempt[]>(() => seedRetries(seedPayments()));
  const [settings, setSettings] = useState<RetrySettings>(loadSettings);
  const [refreshing, setRefreshing] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const retryId = useRef(309);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const pushToast = useCallback((title: string, description?: string) => {
    toastId.current += 1;
    const toast: ToastItem = { id: toastId.current, title, description };
    setToasts((current) => [...current.slice(-2), toast]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  /* Shared retry outcome: after 1.5s the attempt lands as succeeded or
     failed and the payment becomes recovered or failed with attempts + 1. */
  const scheduleOutcome = useCallback(
    (attemptId: string, payment: Payment, quiet: boolean) => {
      const timer = window.setTimeout(() => {
        const recovered = retryRecovers(payment);
        setPayments((current) =>
          current.map((p) =>
            p.id === payment.id
              ? { ...p, status: recovered ? "recovered" : "failed", attempts: p.attempts + 1 }
              : p,
          ),
        );
        setRetries((current) =>
          current.map((r) =>
            r.id === attemptId ? { ...r, status: recovered ? "succeeded" : "failed" } : r,
          ),
        );
        if (!quiet) {
          pushToast(
            recovered ? `Payment ${payment.id} recovered` : `Retry failed for ${payment.id}`,
            recovered
              ? `${formatUsd(payment.amountCents)} collected from ${payment.customer.name}.`
              : `${payment.failure.message} No further attempt was scheduled.`,
          );
        }
      }, 1500);
      timers.current.push(timer);
    },
    [pushToast],
  );

  const retryPayment = useCallback(
    (paymentId: string, quiet = false) => {
      const payment = payments.find((p) => p.id === paymentId);
      if (!payment || payment.status !== "failed") return;
      retryId.current += 1;
      const attempt: RetryAttempt = {
        id: `rt_${retryId.current}`,
        paymentId: payment.id,
        scheduledAt: formatNow(),
        attempts: payment.attempts + 1,
        nextAction: "Retry charge",
        status: "running",
      };
      setRetries((current) => [attempt, ...current]);
      setPayments((current) =>
        current.map((p) => (p.id === paymentId ? { ...p, status: "retrying" } : p)),
      );
      if (!quiet) {
        pushToast(`Retrying ${paymentId}`, `${formatUsd(payment.amountCents)} — attempt ${attempt.attempts}.`);
      }
      scheduleOutcome(attempt.id, payment, quiet);
    },
    [payments, pushToast, scheduleOutcome],
  );

  const retryAllFailed = useCallback(
    (paymentIds: string[]) => {
      if (paymentIds.length === 0) return;
      paymentIds.forEach((id) => retryPayment(id, true));
      pushToast(
        `Retrying ${paymentIds.length} failed payment${paymentIds.length === 1 ? "" : "s"}`,
        "Each retry lands as recovered or failed within a couple of seconds.",
      );
    },
    [pushToast, retryPayment],
  );

  const runRetry = useCallback(
    (attemptId: string) => {
      const attempt = retries.find((r) => r.id === attemptId);
      if (!attempt) return;
      const payment = payments.find((p) => p.id === attempt.paymentId);
      if (!payment || payment.status !== "failed") return;
      if (attempt.status !== "scheduled" && attempt.status !== "failed") return;
      setRetries((current) =>
        current.map((r) => (r.id === attemptId ? { ...r, status: "running" } : r)),
      );
      setPayments((current) =>
        current.map((p) => (p.id === payment.id ? { ...p, status: "retrying" } : p)),
      );
      pushToast(`Running retry ${attemptId}`, `${payment.id} — attempt ${attempt.attempts}.`);
      scheduleOutcome(attempt.id, payment, false);
    },
    [payments, pushToast, retries, scheduleOutcome],
  );

  const runAllDue = useCallback(() => {
    const due = retries.filter(
      (r) => r.status === "scheduled" && payments.find((p) => p.id === r.paymentId)?.status === "failed",
    );
    if (due.length === 0) return;
    due.forEach((attempt) => runRetry(attempt.id));
  }, [payments, retries, runRetry]);

  const writeOff = useCallback(
    (paymentId: string) => {
      const payment = payments.find((p) => p.id === paymentId);
      if (!payment) return;
      setPayments((current) =>
        current.map((p) => (p.id === paymentId ? { ...p, status: "written-off" } : p)),
      );
      pushToast(
        `Payment ${paymentId} written off`,
        `${formatUsd(payment.amountCents)} from ${payment.customer.name} will no longer be retried.`,
      );
    },
    [payments, pushToast],
  );

  const refresh = useCallback(() => {
    setRefreshing(true);
    const timer = window.setTimeout(() => setRefreshing(false), 600);
    timers.current.push(timer);
  }, []);

  const saveSettings = useCallback(
    (next: RetrySettings) => {
      setSettings(next);
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Storage may be unavailable (private mode); settings still apply in memory.
      }
      pushToast("Settings saved", "Your notification and retry-policy settings are stored in this browser.");
    },
    [pushToast],
  );

  const resetDemo = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setPayments(seedPayments());
    setRetries(seedRetries(seedPayments()));
    setView("payments");
    pushToast("Demo data reset", `All ${seedPayments().length} payments and the retry queue are back to their original state.`);
  }, [pushToast]);

  const paymentsById = useMemo(() => new Map(payments.map((p) => [p.id, p])), [payments]);
  const failedCount = payments.filter((p) => p.status === "failed").length;
  const scheduledCount = retries.filter((r) => r.status === "scheduled").length;

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:min-h-11 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <Shell
        view={view}
        onNavigate={setView}
        failedCount={failedCount}
        scheduledCount={scheduledCount}
        onResetDemo={resetDemo}
      >
        {view === "payments" && (
          <PaymentsView
            payments={payments}
            refreshing={refreshing}
            onRefresh={refresh}
            onRetry={(id) => retryPayment(id)}
            onRetryAll={retryAllFailed}
            onWriteOff={writeOff}
          />
        )}
        {view === "retries" && (
          <RetriesView
            retries={retries}
            paymentsById={paymentsById}
            onRunNow={runRetry}
            onRunAllDue={runAllDue}
          />
        )}
        {view === "settings" && (
          <SettingsView settings={settings} onSave={saveSettings} onResetDemo={resetDemo} />
        )}
      </Shell>
      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Shell, type View } from "./components/Shell";
import { ToastRegion, type ToastItem } from "./components/Toast";
import { OverviewView } from "./views/OverviewView";
import { EpisodesView } from "./views/EpisodesView";
import { RevenueView } from "./views/RevenueView";
import { SettingsView } from "./views/SettingsView";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  seedDailyListeners,
  seedEpisodes,
} from "./data";
import type { Episode, EpisodeStatus, ShowSettings } from "./data";

function loadSettings(): ShowSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_SETTINGS;
    const p = parsed as Partial<ShowSettings>;
    return {
      showName: typeof p.showName === "string" && p.showName !== "" ? p.showName : DEFAULT_SETTINGS.showName,
      slug: typeof p.slug === "string" && p.slug !== "" ? p.slug : DEFAULT_SETTINGS.slug,
      emailDigest: typeof p.emailDigest === "boolean" ? p.emailDigest : DEFAULT_SETTINGS.emailDigest,
      subscriberAlerts: typeof p.subscriberAlerts === "boolean" ? p.subscriberAlerts : DEFAULT_SETTINGS.subscriberAlerts,
      currency: p.currency === "USD" || p.currency === "EUR" || p.currency === "GBP" ? p.currency : DEFAULT_SETTINGS.currency,
      payoutSchedule: p.payoutSchedule === "monthly" || p.payoutSchedule === "weekly" ? p.payoutSchedule : DEFAULT_SETTINGS.payoutSchedule,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/* Demo hook, documented in the README: ?table=error forces the episodes
   table into its error state on load, so the error state can be verified
   without breaking the data. */
function forceTableError(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("table") === "error";
  } catch {
    return false;
  }
}

export default function App() {
  const [view, setView] = useState<View>("overview");
  const [episodes, setEpisodes] = useState<Episode[]>(() => seedEpisodes());
  const [settings, setSettings] = useState<ShowSettings>(loadSettings);
  const [episodeQuery, setEpisodeQuery] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const episodeId = useRef(111);
  const forceError = useMemo(forceTableError, []);

  const pushToast = useCallback((title: string, description?: string) => {
    toastId.current += 1;
    const toast: ToastItem = { id: toastId.current, title, description };
    setToasts((current) => [...current.slice(-2), toast]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const searchEpisodes = useCallback((query: string) => {
    setEpisodeQuery(query);
    setView("episodes");
  }, []);

  const addEpisode = useCallback(
    (values: { title: string; published: string; status: EpisodeStatus }) => {
      const episode: Episode = {
        id: `ep_${episodeId.current}`,
        title: values.title,
        published: values.published,
        plays: 0,
        listeners: 0,
        completionPct: null,
        revenueCents: 0,
        status: values.status,
      };
      episodeId.current += 1;
      setEpisodes((current) => [episode, ...current]);
      pushToast(
        `Episode “${episode.title}” added`,
        "It starts with no plays, no listeners, and no revenue.",
      );
    },
    [pushToast],
  );

  const deleteEpisode = useCallback(
    (episode: Episode) => {
      setEpisodes((current) => current.filter((e) => e.id !== episode.id));
      pushToast(`Episode “${episode.title}” deleted`, "The episode was removed from the list.");
    },
    [pushToast],
  );

  const copyLink = useCallback(
    (episode: Episode) => {
      pushToast(
        "Link copied",
        `podmetrics.demo/shows/the-long-listen/${episode.id} is on your clipboard.`,
      );
    },
    [pushToast],
  );

  const saveSettings = useCallback(
    (next: ShowSettings) => {
      setSettings(next);
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Storage may be unavailable (private mode); settings still apply in memory.
      }
      pushToast("Settings saved", "Your show, notification, and payout settings are stored in this browser.");
    },
    [pushToast],
  );

  const resetDemo = useCallback(() => {
    const seeded = seedEpisodes();
    setEpisodes(seeded);
    setSettings(DEFAULT_SETTINGS);
    try {
      window.localStorage.removeItem(SETTINGS_KEY);
    } catch {
      // Storage may be unavailable; the in-memory state is still reset.
    }
    setEpisodeQuery("");
    setView("overview");
    pushToast(
      "Demo data reset",
      `All ${seeded.length} episodes and the settings are back to their original state.`,
    );
  }, [pushToast]);

  // Keep the document title honest about the demo.
  useEffect(() => {
    document.title = "Podmetrics — Podcast analytics (demo data)";
  }, []);

  const unpublishedCount = episodes.filter((e) => e.status !== "published").length;
  const dailyListeners = useMemo(seedDailyListeners, []);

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
        unpublishedCount={unpublishedCount}
        onSearch={searchEpisodes}
        onResetDemo={resetDemo}
      >
        {view === "overview" && (
          <OverviewView
            episodes={episodes}
            dailyListeners={dailyListeners}
            onViewEpisodes={() => setView("episodes")}
          />
        )}
        {view === "episodes" && (
          <EpisodesView
            episodes={episodes}
            query={episodeQuery}
            onQueryChange={setEpisodeQuery}
            forceError={forceError}
            onAddEpisode={addEpisode}
            onDeleteEpisode={deleteEpisode}
            onCopyLink={copyLink}
          />
        )}
        {view === "revenue" && <RevenueView episodes={episodes} />}
        {view === "settings" && (
          <SettingsView
            settings={settings}
            episodes={episodes}
            onSave={saveSettings}
            onResetDemo={resetDemo}
          />
        )}
      </Shell>
      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import type { Episode, EpisodeStatus } from "../data";
import { episodeStatusLabel, formatNumber, formatUsd } from "../data";
import { EpisodeStatusBadge } from "../components/StatusBadge";
import { BarList } from "../components/BarList";
import { Button } from "../components/ui/button";
import {
  Dialog,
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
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
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

type TableState = "loading" | "ready" | "error";

const STATUS_OPTIONS: Array<{ value: "all" | EpisodeStatus; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Draft" },
];

function RowMenu({
  episode,
  onViewDetails,
  onCopyLink,
  onDelete,
}: {
  episode: Episode;
  onViewDetails: (episode: Episode) => void;
  onCopyLink: (episode: Episode) => void;
  onDelete: (episode: Episode) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${episode.title}`}>
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
          </svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onViewDetails(episode)}>View details</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onCopyLink(episode)}>Copy link</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => onDelete(episode)}
          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2 p-4" aria-label="Loading episodes">
      <div className="h-10 w-64 animate-pulse rounded-md bg-muted" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
      ))}
    </div>
  );
}

export function EpisodesView({
  episodes,
  query,
  onQueryChange,
  forceError,
  onAddEpisode,
  onDeleteEpisode,
  onCopyLink,
}: {
  episodes: Episode[];
  query: string;
  onQueryChange: (query: string) => void;
  forceError: boolean;
  onAddEpisode: (episode: { title: string; published: string; status: EpisodeStatus }) => void;
  onDeleteEpisode: (episode: Episode) => void;
  onCopyLink: (episode: Episode) => void;
}) {
  const [tableState, setTableState] = useState<TableState>(forceError ? "error" : "loading");
  const [statusFilter, setStatusFilter] = useState<"all" | EpisodeStatus>("all");
  const [newOpen, setNewOpen] = useState(false);
  const [detail, setDetail] = useState<Episode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Episode | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    if (tableState === "loading") {
      const timer = window.setTimeout(() => setTableState("ready"), 600);
      pending.push(timer);
    }
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
    };
  }, [tableState]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return episodes
      .filter((e) => (statusFilter === "all" ? true : e.status === statusFilter))
      .filter((e) => (q === "" ? true : e.title.toLowerCase().includes(q)))
      .sort((a, b) => b.published.localeCompare(a.published));
  }, [episodes, query, statusFilter]);

  /* Plays bar list: the published episodes in the current filter, most
     plays first, bar sized by plays. Scheduled and draft episodes have no
     plays, so they are not listed here. */
  const publishedFiltered = useMemo(
    () =>
      filtered
        .filter((e) => e.status === "published")
        .sort((a, b) => b.plays - a.plays),
    [filtered],
  );
  const maxPlays =
    publishedFiltered.length > 0 ? publishedFiltered[0].plays : 0;
  const minPlays =
    publishedFiltered.length > 0
      ? publishedFiltered[publishedFiltered.length - 1].plays
      : 0;
  const playRows = publishedFiltered.map((episode) => ({
    key: episode.id,
    label: episode.title,
    value: `${formatNumber(episode.plays)} plays · ${episode.completionPct !== null ? `${episode.completionPct}% completion` : "no completion yet"}`,
    pct: maxPlays > 0 ? (episode.plays / maxPlays) * 100 : 0,
  }));

  function refresh() {
    setTableState("loading");
  }

  function retry() {
    setTableState("loading");
  }

  function clearFilters() {
    onQueryChange("");
    setStatusFilter("all");
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-22 font-semibold text-foreground">Episodes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every episode of The Long Listen, newest first. All figures are demo data.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={refresh}>
            Refresh
          </Button>
          <Button onClick={() => setNewOpen(true)}>New episode</Button>
        </div>
      </div>

      <section aria-label="Episodes table" className="min-w-0">
        <div className="rounded-lg border bg-card">
          {/* Filters row: 40px at md and above (L3), wraps with padding below md */}
          <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2 md:h-10 md:py-0">
            <Input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              aria-label="Search episodes by title"
              placeholder="Search episodes…"
              className="h-9 w-64"
            />
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as "all" | EpisodeStatus)}
            >
              <SelectTrigger aria-label="Filter by status" className="h-9 w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="ml-auto text-sm text-muted-foreground">
              {filtered.length} of {episodes.length} episodes
            </span>
          </div>

          {tableState === "loading" ? (
            <SkeletonRows />
          ) : (
            <Table>
              <TableCaption className="sr-only">
                Episodes, sorted by publish date, newest first.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Episode</TableHead>
                  <TableHead scope="col">Published</TableHead>
                  <TableHead scope="col" className="text-right">Plays</TableHead>
                  <TableHead scope="col" className="text-right">Revenue</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableState === "error" ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-16 text-center">
                      <span className="text-sm text-foreground">Episodes could not be loaded.</span>{" "}
                      <span className="text-sm text-muted-foreground">
                        The demo data failed to load — try again.
                      </span>{" "}
                      <Button variant="link" size="sm" className="h-auto px-0" onClick={retry}>
                        Retry
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-16 text-center">
                      <span className="text-sm text-muted-foreground">
                        {query.trim() === ""
                          ? "No episodes have this status."
                          : `No episodes match “${query.trim()}”.`}
                      </span>{" "}
                      <Button variant="link" size="sm" className="h-auto px-0" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((episode) => (
                    <TableRow key={episode.id}>
                      <TableCell className="font-medium">{episode.title}</TableCell>
                      <TableCell className="tabular-nums">{episode.published}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {episode.status === "published" ? formatNumber(episode.plays) : "—"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {episode.status === "published" ? formatUsd(episode.revenueCents) : "—"}
                      </TableCell>
                      <TableCell>
                        <EpisodeStatusBadge status={episode.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <RowMenu
                          episode={episode}
                          onViewDetails={setDetail}
                          onCopyLink={onCopyLink}
                          onDelete={setDeleteTarget}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}

          <div className="flex h-12 items-center justify-between border-t px-4 text-sm text-muted-foreground">
            <p>
              Showing 1–{filtered.length} of {episodes.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Plays and completion — a bar list, not a second table: one row per
          published episode in the current filter, bar sized by plays. */}
      <section aria-label="Plays and completion by episode" className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">
          Plays and completion by episode
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {publishedFiltered.length === 0
            ? "No published episodes match the current search or filter."
            : `Plays across the ${publishedFiltered.length} published episodes shown range from ${formatNumber(minPlays)} to ${formatNumber(maxPlays)}.`}
        </p>
        {publishedFiltered.length > 0 && (
          <div className="mt-4">
            <BarList rows={playRows} />
          </div>
        )}
      </section>

      <NewEpisodeDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onAdd={(values) => {
          onAddEpisode(values);
          setNewOpen(false);
        }}
      />

      <EpisodeDetailDialog episode={detail} onClose={() => setDetail(null)} />

      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete episode?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `“${deleteTarget.title}” will be removed from the episode list. This cannot be undone.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) onDeleteEpisode(deleteTarget);
                setDeleteTarget(null);
              }}
            >
              Delete episode
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NewEpisodeDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (episode: { title: string; published: string; status: EpisodeStatus }) => void;
}) {
  const titleId = useId();
  const dateId = useId();
  const statusId = useId();
  const [title, setTitle] = useState("");
  const [published, setPublished] = useState("2026-12-22");
  const [status, setStatus] = useState<EpisodeStatus>("draft");
  const [titleError, setTitleError] = useState<string | null>(null);

  function close(nextOpen: boolean) {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setTitle("");
      setPublished("2026-12-22");
      setStatus("draft");
      setTitleError(null);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (title.trim() === "") {
      setTitleError("Enter a title for the episode.");
      return;
    }
    setTitleError(null);
    onAdd({ title: title.trim(), published, status });
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New episode</DialogTitle>
          <DialogDescription>
            Add an episode to The Long Listen. It starts with no plays, no
            listeners, and no revenue.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor={titleId} className="text-sm font-medium leading-none">
              Episode title
            </label>
            <Input
              id={titleId}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-describedby={titleError ? `${titleId}-error` : `${titleId}-hint`}
              aria-invalid={Boolean(titleError)}
              placeholder="e.g. The sound of a data center"
            />
            {titleError ? (
              <p id={`${titleId}-error`} role="alert" className="text-sm font-medium text-destructive">
                {titleError}
              </p>
            ) : (
              <p id={`${titleId}-hint`} className="text-sm text-muted-foreground">
                The title listeners see in their app.
              </p>
            )}
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={dateId} className="text-sm font-medium leading-none">
              Publish date
            </label>
            <Input
              id={dateId}
              type="date"
              value={published}
              onChange={(event) => setPublished(event.target.value)}
              aria-describedby={`${dateId}-hint`}
            />
            <p id={`${dateId}-hint`} className="text-sm text-muted-foreground">
              The date the episode is scheduled to publish.
            </p>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={statusId} className="text-sm font-medium leading-none">
              Status
            </label>
            <Select value={status} onValueChange={(value) => setStatus(value as EpisodeStatus)}>
              <SelectTrigger id={statusId}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit">Add episode</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EpisodeDetailDialog({
  episode,
  onClose,
}: {
  episode: Episode | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={episode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {episode && (
          <>
            <DialogHeader>
              <DialogTitle>{episode.title}</DialogTitle>
              <DialogDescription>
                Published {episode.published} · {episodeStatusLabel(episode.status)}
              </DialogDescription>
            </DialogHeader>
            <dl className="divide-y divide-border border-y border-border">
              <div className="grid grid-cols-2 gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Plays</dt>
                <dd className="text-right text-sm tabular-nums text-foreground">
                  {episode.status === "published" ? formatNumber(episode.plays) : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Listeners</dt>
                <dd className="text-right text-sm tabular-nums text-foreground">
                  {episode.status === "published" ? formatNumber(episode.listeners) : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Completion</dt>
                <dd className="text-right text-sm tabular-nums text-foreground">
                  {episode.completionPct !== null ? `${episode.completionPct}%` : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Revenue</dt>
                <dd className="text-right text-sm tabular-nums text-foreground">
                  {episode.status === "published" ? formatUsd(episode.revenueCents) : "—"}
                </dd>
              </div>
            </dl>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

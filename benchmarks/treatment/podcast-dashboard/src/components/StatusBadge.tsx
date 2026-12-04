import type { EpisodeStatus } from "../data";
import { episodeStatusLabel } from "../data";
import { Badge } from "./ui/badge";

/* Status is always text + colour, never colour alone. */
export function EpisodeStatusBadge({ status }: { status: EpisodeStatus }) {
  switch (status) {
    case "published":
      return <Badge variant="success">{episodeStatusLabel(status)}</Badge>;
    case "scheduled":
      return <Badge variant="warning">{episodeStatusLabel(status)}</Badge>;
    case "draft":
      return <Badge variant="neutral">{episodeStatusLabel(status)}</Badge>;
  }
}

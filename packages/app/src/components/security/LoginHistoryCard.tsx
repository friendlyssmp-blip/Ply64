import { useEffect, useState } from "react";
import { Card } from "@ply64/ui";
import { formatDateTime } from "../../lib/formatDate";
import { listLoginEvents, type LoginEventRow } from "../../services/account";
import { en } from "../../strings/en";

/** Recent sign-in history: device, OS, approximate country and time. */
export function LoginHistoryCard() {
  const [events, setEvents] = useState<LoginEventRow[] | null>(null);

  useEffect(() => {
    let active = true;
    void listLoginEvents(20)
      .then((rows) => {
        if (active) setEvents(rows);
      })
      .catch(() => {
        if (active) setEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-lg font-bold">{en.security.historyTitle}</h2>
      {events && events.length === 0 ? (
        <p className="text-sm text-text-2">{en.security.historyEmpty}</p>
      ) : null}
      {events && events.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm first:pt-0 last:pb-0">
              <span className="font-semibold text-text-1">
                {event.device || "Browser"} · {event.os || "Unknown OS"}
              </span>
              <span className="text-text-2">
                {event.country ?? en.security.historyUnknownLocation} · {formatDateTime(event.at)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

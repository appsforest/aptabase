import { parseJSON } from "date-fns";
import { Granularity } from "./query";

function getPeriodStart(date: Date, granularity: Granularity): number {
  switch (granularity) {
    case "hour":
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), date.getUTCHours());
    case "day":
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    case "month":
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
  }
}

function getNextPeriodStart(periodStart: number, granularity: Granularity): number {
  const date = new Date(periodStart);
  switch (granularity) {
    case "hour":
      return periodStart + 60 * 60 * 1000;
    case "day":
      return periodStart + 24 * 60 * 60 * 1000;
    case "month":
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  }
}

// Stats are grouped by UTC hour, day or month, but the selected range rarely lines up with them (e.g. "Last
// 24 hours" starts in the middle of an hour). Charts query whole periods so the first and last points hold
// all of their data instead of only the part inside the range.
export function alignToPeriods(startDateIso: string, endDateIso: string, granularity: Granularity) {
  if (!startDateIso || !endDateIso) return { startDateIso, endDateIso };

  const start = getPeriodStart(new Date(startDateIso), granularity);
  const end = getNextPeriodStart(getPeriodStart(new Date(endDateIso), granularity), granularity) - 1;
  return { startDateIso: new Date(start).toISOString(), endDateIso: new Date(end).toISOString() };
}

// The current period is still in progress, so it only holds part of its data and is flagged as partial
// instead of looking like a drop.
export function getPartialPeriods(periods: string[], granularity: Granularity, now: Date = new Date()): boolean[] {
  return periods.map((period) => getNextPeriodStart(parseJSON(period).getTime(), granularity) > now.getTime());
}

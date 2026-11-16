import { describe, expect, it } from "vitest";
import { alignToPeriods, getPartialPeriods } from "./chart-periods";

describe("alignToPeriods", () => {
  it("widens a rolling 24h range to whole hours", () => {
    expect(alignToPeriods("2026-11-15T10:31:00.000Z", "2026-11-16T10:31:59.999Z", "hour")).toEqual({
      startDateIso: "2026-11-15T10:00:00.000Z",
      endDateIso: "2026-11-16T10:59:59.999Z",
    });
  });

  it("widens a range starting at local midnight outside UTC to whole UTC days", () => {
    // "Last 7 days" for a browser in UTC+1
    expect(alignToPeriods("2026-11-09T22:59:00.000Z", "2026-11-16T22:59:59.999Z", "day")).toEqual({
      startDateIso: "2026-11-09T00:00:00.000Z",
      endDateIso: "2026-11-16T23:59:59.999Z",
    });
  });

  it("widens to whole months, including short ones", () => {
    expect(alignToPeriods("2025-11-16T08:00:00.000Z", "2026-02-10T23:59:59.999Z", "month")).toEqual({
      startDateIso: "2025-11-01T00:00:00.000Z",
      endDateIso: "2026-02-28T23:59:59.999Z",
    });
  });

  it("keeps a range that already lines up with the periods", () => {
    expect(alignToPeriods("2026-10-01T00:00:00.000Z", "2026-10-31T23:59:59.999Z", "day")).toEqual({
      startDateIso: "2026-10-01T00:00:00.000Z",
      endDateIso: "2026-10-31T23:59:59.999Z",
    });
  });

  it("leaves an unset range alone", () => {
    expect(alignToPeriods("", "", "hour")).toEqual({ startDateIso: "", endDateIso: "" });
  });
});

describe("getPartialPeriods", () => {
  const now = new Date("2026-11-16T10:31:30Z");

  it("flags only the hour in progress", () => {
    const periods = ["2026-11-16T08:00:00", "2026-11-16T09:00:00", "2026-11-16T10:00:00"];
    expect(getPartialPeriods(periods, "hour", now)).toEqual([false, false, true]);
  });

  it("flags only the day in progress", () => {
    const periods = ["2026-11-14T00:00:00Z", "2026-11-15T00:00:00Z", "2026-11-16T00:00:00Z"];
    expect(getPartialPeriods(periods, "day", now)).toEqual([false, false, true]);
  });

  it("flags only the month in progress", () => {
    const periods = ["2026-09-01T00:00:00Z", "2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z"];
    expect(getPartialPeriods(periods, "month", now)).toEqual([false, false, true]);
  });

  it("flags nothing for a range in the past", () => {
    const periods = ["2026-10-30T00:00:00Z", "2026-10-31T00:00:00Z"];
    expect(getPartialPeriods(periods, "day", now)).toEqual([false, false]);
  });
});

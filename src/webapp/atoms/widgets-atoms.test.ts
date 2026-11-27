import { createStore } from "jotai";
import { describe, expect, it, vi } from "vitest";

const savedWidget = (id: string, type: string, orderIndex: number) => ({
  id,
  title: id,
  type,
  isMinimized: false,
  isDefined: true,
  orderIndex,
});

// The default layout before the Languages widget existed
const layoutWithoutLanguages = (orderIndexes: Record<string, number> = {}) =>
  [
    savedWidget("main-chart", "events-chart", 1),
    savedWidget("screen-viewed", "screen-viewed", 2),
    savedWidget("event", "events", 3),
    savedWidget("country", "countries", 4),
    savedWidget("world-map", "world-map", 5),
    savedWidget("version", "app-versions", 6),
    savedWidget("os", "operating-systems", 7),
    savedWidget("device-models", "device-models", 8),
  ].map((w) => ({ ...w, orderIndex: orderIndexes[w.id] ?? w.orderIndex }));

// The saved layout is read when the module loads, so it's imported after setting it
async function dashboardOrder(saved?: object[]) {
  localStorage.clear();
  if (saved) localStorage.setItem("dashboard_widgets_map", JSON.stringify({ app: saved }));

  vi.resetModules();
  const { getDashboardWidgetsForAppAtom } = await import("./widgets-atoms");
  const widgets = createStore().get(getDashboardWidgetsForAppAtom)("app");
  return widgets.toSorted((wa, wb) => wa.orderIndex - wb.orderIndex).map((w) => w.id);
}

describe("dashboard widgets", () => {
  it("shows Languages after Events by default", async () => {
    expect((await dashboardOrder()).slice(0, 5)).toEqual(["main-chart", "screen-viewed", "event", "language", "country"]);
  });

  it("adds Languages after Events to a layout saved before it existed", async () => {
    expect(await dashboardOrder(layoutWithoutLanguages())).toEqual([
      "main-chart",
      "screen-viewed",
      "event",
      "language",
      "country",
      "world-map",
      "version",
      "os",
      "device-models",
    ]);
  });

  it("follows Events where the saved layout moved it", async () => {
    // Dragging Events onto Countries swaps their positions in the grid
    expect(await dashboardOrder(layoutWithoutLanguages({ event: 3, country: 2 }))).toEqual([
      "main-chart",
      "screen-viewed",
      "country",
      "event",
      "language",
      "world-map",
      "version",
      "os",
      "device-models",
    ]);
  });
});

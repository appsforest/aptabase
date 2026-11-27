import { LazyLoad } from "@components/LazyLoad";
import { Page, PageHeading } from "@components/Page";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/Tooltip";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { Application, useApps, useCurrentApp } from "@features/apps";
import { IconShare } from "@tabler/icons-react";
import { useAtomValue, useSetAtom } from "jotai/react";
import { useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { dashboardWidgetsAtom, getDashboardWidgetsForAppAtom, SingleWidgetConfig } from "../../atoms/widgets-atoms";
import { CurrentFilters } from "./CurrentFilters";
import { AppShareInfo } from "./dashboard/AppShareInfo";
import { CountryWidget } from "./dashboard/CountryWidget";
import { DeviceModelsWidget } from "./dashboard/DevicesWidget";
import { EventWidget } from "./dashboard/EventWidget";
import { LanguageWidget } from "./dashboard/LanguageWidget";
import { OSWidget } from "./dashboard/OSWidget";
import { OnboardingDashboard } from "./dashboard/OnboardingDashboard";
import { ScreenViewedWidget } from "./dashboard/ScreenViewedWidget";
import { TeaserDashboardContainer } from "./dashboard/TeaserDashboardContainer";
import { VersionWidget } from "./dashboard/VersionWidget";
import { WidgetContainer } from "./dashboard/WidgetContainer";
import { WorldMapWidget } from "./dashboard/WorldMapWidget";
import { DateFilterContainer } from "./date-filters/DateFilterContainer";
import { MainChartWidget } from "./key_metrics/MainChartWidget";
import { AppLockedContent } from "./locked/AppLockedContent";
import { BuildModeSelector } from "./mode/BuildModeSelector";
import { DebugModeBanner } from "./mode/DebugModeBanner";
Component.displayName = "DashboardPage";

export function Component() {
  const app = useCurrentApp();

  // Guards live here, above any hook of the dashboard itself: returning early
  // between hooks changes the hook count when switching between apps.
  if (!app) return <Navigate to="/" />;
  if (app.lockReason) {
    return (
      <TeaserDashboardContainer app={app}>
        <AppLockedContent reason={app.lockReason} />
      </TeaserDashboardContainer>
    );
  }

  if (!app.hasEvents) return <OnboardingDashboard app={app} />;

  return <AppDashboard app={app} />;
}

function AppDashboard({ app }: { app: Application }) {
  const { buildMode } = useApps();
  const navigate = useNavigate();
  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  const getWidgetsForApp = useAtomValue(getDashboardWidgetsForAppAtom);
  const widgetsConfig = getWidgetsForApp(app.id);
  const setWidgetsConfig = useSetAtom(dashboardWidgetsAtom);
  const widgetsOrder = useMemo(
    () => widgetsConfig.toSorted((wa, wb) => wa.orderIndex - wb.orderIndex).map((w) => w.id),
    [widgetsConfig]
  );

  const resetFilters = () => navigate(`/${app.id}/`);

  const toggleMinimize = (widgetId: string) => {
    setWidgetsConfig({
      type: "toggle-minimized",
      widgetId,
      appId: app.id,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const newOverIndex = widgetsOrder.indexOf(active.id.toString());
      const newActiveIndex = widgetsOrder.indexOf(over.id.toString());

      setWidgetsConfig({
        type: "update-order",
        widgetId: active.id.toString(),
        active: { widgetId: active.id.toString(), newIndex: newActiveIndex },
        over: { widgetId: over.id.toString(), newIndex: newOverIndex },
        appId: app.id,
      });
    }
  };

  const removeWidget = (widgetId: string) => {
    setWidgetsConfig({
      type: "toggle-is-defined",
      widgetId,
      appId: app.id,
    });
  };

  const renderWidget = (widgetId: string) => {
    const props = { appId: app.id, appName: app.name };
    const widget = widgetsConfig.find((w: SingleWidgetConfig) => w.id === widgetId)!;

    switch (widget.type) {
      // case "custom-events-chart":
      //   return (
      //     <WidgetContainer
      //       key={widgetId}
      //       widgetConfig={widget}
      //       widgetName={widget?.title ?? "Custom Chart"}
      //       className="col-span-3"
      //       onToggleMinimize={() => toggleMinimize(widgetId)}
      //       onRemove={() => removeWidget(widgetId)}
      //     >
      //       <EventsChartWidget {...props} widgetConfig={widget} />
      //     </WidgetContainer>
      //   );
      case "events-chart":
        return (
          <LazyLoad key={widgetId} className="col-span-3">
            <WidgetContainer
              key={widgetId}
              widgetConfig={widget}
              widgetName={widget?.title ?? "Events Chart"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
            >
              <MainChartWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "countries":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Countries"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <CountryWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "world-map":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-2">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "World Map"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <WorldMapWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "operating-systems":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Operating Systems"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <OSWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "screen-viewed":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Screen Viewed"}
              className="h-full"
              onToggleMinimize={() => toggleMinimize(widgetId)}
            >
              <ScreenViewedWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "events":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Events"}
              className="h-full"
              onToggleMinimize={() => toggleMinimize(widgetId)}
            >
              <EventWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "app-versions":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "App Versions"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <VersionWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "device-models":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Device Models"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <DeviceModelsWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      case "languages":
        return (
          <LazyLoad key={widgetId} className="col-span-3 md:col-span-1">
            <WidgetContainer
              widgetConfig={widget}
              widgetName={widget?.title ?? "Languages"}
              onToggleMinimize={() => toggleMinimize(widgetId)}
              className="h-full"
            >
              <LanguageWidget {...props} />
            </WidgetContainer>
          </LazyLoad>
        );
      default:
        return null;
    }
  };

  const aside = () => {
    if (app.hasOwnership) return null;
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>
            <IconShare className="h-4 w-4 text-muted-foreground" />
          </TooltipTrigger>
          <TooltipContent>
            <LazyLoad key="shared-with-me">
              <AppShareInfo appId={app.id} />
            </LazyLoad>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <Page title={app.name}>
      {buildMode === "debug" && <DebugModeBanner />}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <PageHeading title="Dashboard" aside={aside()} onClick={resetFilters} />
          <div className="flex items-end space-x-2">
            <BuildModeSelector />
            <DateFilterContainer />
          </div>
        </div>
        <div className="flex w-full justify-end">
          <CurrentFilters />
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={widgetsOrder} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-3 md:grid-cols-3 gap-4">
              {widgetsOrder.map((widgetId: string) => renderWidget(widgetId))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </Page>
  );
}

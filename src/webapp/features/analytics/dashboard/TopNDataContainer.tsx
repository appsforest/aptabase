import { useApps } from "@features/apps";
import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import { dateFilterValuesAtom } from "../../../atoms/date-atoms";
import { QueryParams, TopNItem, TopNQueryChildrenProps } from "../query";
import { useDashboardFilters } from "../use-dashboard-filters";

type Props = {
  appId: string;
  queryName: string;
  query: (params: QueryParams) => Promise<TopNItem[]>;
  children: (props: TopNQueryChildrenProps) => JSX.Element;
};

export function TopNDataContainer(props: Props) {
  const { buildMode } = useApps();
  const filters = useDashboardFilters();
  const { startDateIso, endDateIso, granularity } = useAtomValue(dateFilterValuesAtom);

  const { isLoading, isError, data, refetch } = useQuery({
    queryKey: [
      props.queryName,
      buildMode,
      props.appId,
      startDateIso,
      endDateIso,
      filters,
    ],
    queryFn: () =>
      props.query({
        buildMode,
        appId: props.appId,
        startDate: startDateIso,
        endDate: endDateIso,
        granularity,
        ...filters,
      }),
    staleTime: 10000,
    enabled: !!startDateIso && !!endDateIso && !!granularity,
  });

  return props.children({ isLoading, isError, items: data || [], refetch });
}

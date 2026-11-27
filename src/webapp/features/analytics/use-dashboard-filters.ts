import { useSearchParams } from "react-router-dom";

// Filters set from the dashboard URL, applied to every widget's query
export function useDashboardFilters() {
  const [searchParams] = useSearchParams();

  return {
    countryCode: searchParams.get("countryCode") || "",
    appVersion: searchParams.get("appVersion") || "",
    eventName: searchParams.get("eventName") || "",
    osName: searchParams.get("osName") || "",
    language: searchParams.get("language") || "",
  };
}

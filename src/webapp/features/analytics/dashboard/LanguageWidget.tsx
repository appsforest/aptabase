import { topLanguages, topLocales } from "../query";
import { useDashboardFilters } from "../use-dashboard-filters";
import { Language } from "./Language";
import { TopNChart } from "./TopNChart";
import { TopNDataContainer } from "./TopNDataContainer";
import { TopNTitle } from "./TopNTitle";

type Props = {
  appId: string;
};

export function LanguageWidget(props: Props) {
  const { language } = useDashboardFilters();

  if (language) {
    return (
      <TopNDataContainer appId={props.appId} queryName="top-locales" query={topLocales}>
        {(data) => (
          <TopNChart
            {...data}
            id="locales"
            key="locales"
            title={
              <TopNTitle backProperty="language">
                <Language locale={language} />
              </TopNTitle>
            }
            defaultFormat="percentage"
            valueLabel="Sessions"
            renderRow={(item) => <Language locale={item.name} />}
          />
        )}
      </TopNDataContainer>
    );
  }

  return (
    <TopNDataContainer appId={props.appId} queryName="top-languages" query={topLanguages}>
      {(data) => (
        <TopNChart
          {...data}
          id="languages"
          key="languages"
          title="Languages"
          searchParamKey="language"
          defaultFormat="percentage"
          valueLabel="Sessions"
          renderRow={(item) => <Language locale={item.name} />}
        />
      )}
    </TopNDataContainer>
  );
}

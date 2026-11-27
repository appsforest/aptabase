type Props = {
  locale: string;
};

const languageNames = new Intl.DisplayNames(["en"], { type: "language", languageDisplay: "standard" });

function getLanguageName(locale: string) {
  try {
    return languageNames.of(locale);
  } catch {
    // Thrown for values that aren't valid language tags
    return undefined;
  }
}

// Renders a language code (fr) or a full locale (fr-ca) by its English name
export function Language(props: Props) {
  if (!props.locale) {
    return <i>(not set)</i>;
  }

  const name = getLanguageName(props.locale);

  return (
    <span className="flex items-center space-x-2">
      <p>{name ?? props.locale}</p>
      {name && name !== props.locale && <p className="text-muted-foreground">{props.locale}</p>}
    </span>
  );
}

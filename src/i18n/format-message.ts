/** Fills `{name}` placeholders of a translated message; unknown placeholders are left as they are. */
export const formatMessage = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  );

/** A test for the quick search: true when any value contains the text, or when there is no text. */
export const matcher = (query = "") => {
  const needle = query.trim().toLowerCase();
  return (...values: (string | null | undefined)[]) => !needle || values.some((v) => v?.toLowerCase().includes(needle));
};

export const formatDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const weekday = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short" });
export const formatNumber = (n: number) => n.toLocaleString("en-IN");

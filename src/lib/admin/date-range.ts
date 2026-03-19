export function getDateRange(searchParams: { range?: string; from?: string; to?: string }): {
  from: Date;
  to: Date;
  label: string;
} {
  const now = new Date();
  const to = searchParams.to ? new Date(searchParams.to) : now;

  switch (searchParams.range) {
    case "today":
      return { from: new Date(now.setHours(0, 0, 0, 0)), to: new Date(), label: "Today" };
    case "7d":
      return { from: new Date(Date.now() - 7 * 86400000), to: new Date(), label: "Last 7 Days" };
    case "90d":
      return { from: new Date(Date.now() - 90 * 86400000), to: new Date(), label: "Last 90 Days" };
    case "custom":
      if (searchParams.from) {
        return { from: new Date(searchParams.from), to, label: "Custom" };
      }
      break;
  }

  // Default: last 30 days
  return { from: new Date(Date.now() - 30 * 86400000), to: new Date(), label: "Last 30 Days" };
}

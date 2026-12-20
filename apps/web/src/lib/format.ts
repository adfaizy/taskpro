/** Turn a Firestore Timestamp, Date, ISO string or number into a Date (or null). */
export const toDate = (value: any): Date | null => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

export const formatDate = (value: any, fallback = "—"): string => {
  const d = toDate(value);
  return d ? d.toLocaleDateString() : fallback;
};

export const formatTime = (value: any, fallback = ""): string => {
  const d = toDate(value);
  return d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : fallback;
};

export const statusColor = (
  status: string
): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
  switch (status) {
    case "completed":
    case "paid":
    case "approved":
      return "success";
    case "in-progress":
      return "info";
    case "pending":
      return "warning";
    case "rejected":
    case "failed":
      return "error";
    default:
      return "default";
  }
};

export const priorityColor = (priority: string): "default" | "error" | "warning" | "info" => {
  switch (priority) {
    case "high":
      return "error";
    case "medium":
      return "warning";
    case "low":
      return "info";
    default:
      return "default";
  }
};

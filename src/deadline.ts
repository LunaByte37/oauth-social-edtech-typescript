export type Course = { id: string; title: string; deadline: string };
export function deadlineStatus(course: Course, now = new Date()): "open" | "due" | "late" {
  const deadline = new Date(course.deadline).getTime();
  const current = now.getTime();
  if (current < deadline - 24 * 60 * 60 * 1000) return "open";
  if (current <= deadline) return "due";
  return "late";
}

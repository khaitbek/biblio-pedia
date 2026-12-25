function monthAndYear(date: Date) {
  return date.toLocaleDateString("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function describeActivity(joinedAt: Date, lastActiveAt: Date) {
  const lastActive = monthAndYear(lastActiveAt);
  const when =
    lastActive === monthAndYear(new Date()) ? "this month" : `in ${lastActive}`;
  return `Joined in ${monthAndYear(joinedAt)}, last active ${when}`;
}

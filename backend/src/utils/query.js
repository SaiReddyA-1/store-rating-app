/**
 * Turns ?sortBy=&order= into a Prisma orderBy object.
 *
 * sortBy is checked against a whitelist so a query string can never reach
 * Prisma with an arbitrary field name.
 */
export const buildOrderBy = (sortBy, order, allowed, fallback = allowed[0]) => {
  const field = allowed.includes(sortBy) ? sortBy : fallback;
  const direction = String(order).toLowerCase() === 'desc' ? 'desc' : 'asc';
  return { [field]: direction };
};

/** Case insensitive "contains" filter, or undefined when the value is blank. */
export const contains = (value) =>
  value && String(value).trim()
    ? { contains: String(value).trim(), mode: 'insensitive' }
    : undefined;

/** Drops undefined keys so Prisma sees a clean where clause. */
export const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

/** Average of a rating array, rounded to one decimal. Null when there are none. */
export const averageOf = (ratings) => {
  if (!ratings || ratings.length === 0) return null;
  const total = ratings.reduce((sum, r) => sum + r.value, 0);
  return Math.round((total / ratings.length) * 10) / 10;
};

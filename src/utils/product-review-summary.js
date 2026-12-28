export function summarizeProductReviews(groups) {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const group of groups) distribution[group.rating] = group._count._all;
  const count = Object.values(distribution).reduce((sum, value) => sum + value, 0);
  const average = count
    ? Object.entries(distribution).reduce((sum, [rating, value]) => sum + Number(rating) * value, 0) / count
    : null;
  return { count, average, distribution };
}

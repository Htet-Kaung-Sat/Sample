export const getBusinessStartDate = (now = new Date()) => {
  const d = new Date(now);
  if (d.getHours() < 7) {
    d.setDate(d.getDate() - 1);
  }
  d.setHours(7, 0, 0, 0);
  return d;
};

export const getBusinessEndDate = (start: Date) => {
  const d = new Date(start);
  d.setDate(d.getDate() + 1);
  d.setHours(6, 59, 59, 999);
  return d;
};

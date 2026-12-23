const DAY_MS = 24 * 60 * 60 * 1000;

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

export const getPakistanDateKey = (date = new Date()) => {
  return new Date(date.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 10);
};

export const getDashboardDateRange = (days = 7, now = new Date()) => {
  const today = getPakistanDateKey(now);

  const todayStart = new Date(`${today}T00:00:00+05:00`);

  const endDate = new Date(todayStart.getTime() + DAY_MS);

  const startDate = new Date(endDate.getTime() - days * DAY_MS);

  const previousStartDate = new Date(startDate.getTime() - days * DAY_MS);

  return {
    startDate,
    endDate,
    previousStartDate,
    previousEndDate: startDate,
  };
};

export const getMonthlyDateRange = (
  month = getPakistanDateKey().slice(0, 7),
) => {
  const [year, monthNumber] = month.split("-").map(Number);

  const startDate = new Date(
    Date.UTC(year, monthNumber - 1, 1) - PKT_OFFSET_MS,
  );

  const endDate = new Date(Date.UTC(year, monthNumber, 1) - PKT_OFFSET_MS);

  return {
    month,
    startDate,
    endDate,
  };
};

export const getDateKeys = (startDate, endDate) => {
  const dates = [];

  for (
    let time = startDate.getTime();
    time < endDate.getTime();
    time += DAY_MS
  ) {
    dates.push(getPakistanDateKey(new Date(time)));
  }

  return dates;
};

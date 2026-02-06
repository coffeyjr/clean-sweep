const ordinal = (n: number) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n}st`;
  if (mod10 === 2 && mod100 !== 12) return `${n}nd`;
  if (mod10 === 3 && mod100 !== 13) return `${n}rd`;
  return `${n}th`;
};

export const formatLongDate = (value: string) => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  const month = date.toLocaleDateString(undefined, { month: 'long' });
  const day = ordinal(date.getDate());
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
};

export const formatShortDate = (value: string) => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatLongDateTime = (dateValue: string, timeWindow: string) => {
  if (!dateValue) return '';
  const date = formatLongDate(dateValue);
  return `${date} at ${timeWindow}`;
};

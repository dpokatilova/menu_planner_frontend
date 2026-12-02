const UNIT_LABELS = { g: 'г', ml: 'мл', pcs: 'шт' };

const MEAL_LABELS = {
  breakfast: 'Сніданок',
  lunch: 'Обід',
  dinner: 'Вечеря',
  snack: 'Перекус',
};

const WEEKDAYS = [
  'Понеділок', 'Вівторок', 'Середа', 'Четвер',
  'П’ятниця', 'Субота', 'Неділя',
];

function formatAmount(amount, unit) {
  const number = Number(amount);
  const pretty = Number.isInteger(number) ? number : number.toFixed(2);
  return `${pretty} ${UNIT_LABELS[unit] || unit}`;
}

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function nextMonday() {
  const now = new Date();
  const date = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
  );
  const isoWeekday = date.getUTCDay() === 0 ? 7 : date.getUTCDay();
  date.setUTCDate(date.getUTCDate() + (8 - isoWeekday));
  return date.toISOString().slice(0, 10);
}

const MINUTES_PER_DAY = 24 * 60;

function assertClockTime(hour, minute) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError("Hour must be an integer from 0 through 23.");
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new RangeError("Minute must be an integer from 0 through 59.");
  }
}

export function toggleSelection(selectedValues, value) {
  return selectedValues.includes(value)
    ? selectedValues.filter((selected) => selected !== value)
    : [...selectedValues, value];
}

export function adjustClockTime(hour, minute, deltaMinutes) {
  assertClockTime(hour, minute);
  if (!Number.isSafeInteger(deltaMinutes)) {
    throw new RangeError("Time adjustment must be a safe whole number of minutes.");
  }

  const currentMinutes = hour * 60 + minute;
  const offsetMinutes = ((deltaMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const wrappedMinutes = (currentMinutes + offsetMinutes) % MINUTES_PER_DAY;
  return {
    hour: Math.floor(wrappedMinutes / 60),
    minute: wrappedMinutes % 60,
  };
}

export function formatClockTime(hour, minute) {
  assertClockTime(hour, minute);
  const period = hour < 12 ? "AM" : "PM";
  const shownHour = hour % 12 || 12;
  return `${shownHour}:${String(minute).padStart(2, "0")} ${period}`;
}

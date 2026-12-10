export function toggleSelection<T extends string | number>(selectedValues: readonly T[], value: T): T[];
export function adjustClockTime(hour: number, minute: number, deltaMinutes: number): { hour: number; minute: number };
export function formatClockTime(hour: number, minute: number): string;

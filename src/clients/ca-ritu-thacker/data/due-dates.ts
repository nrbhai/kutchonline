// Regular statutory due dates for Indian income tax, TDS and GST.
// These are the dates fixed by law; the government sometimes extends them,
// which is why the page tells visitors to confirm with the office.
// Shared by the build (first paint) and the browser (recomputed on load, so
// a page built weeks ago still shows the right upcoming dates).

export interface DueDate {
  date: Date;
  title: string;
  detail: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const ADVANCE_TAX: Record<number, string> = {
  5: 'First instalment: 15% of the year’s tax',
  8: 'Second instalment: 45% of the year’s tax',
  11: 'Third instalment: 75% of the year’s tax',
  2: 'Final instalment: 100% of the year’s tax',
};

const TDS_RETURN_QUARTER: Record<number, string> = {
  6: 'April–June',
  9: 'July–September',
  0: 'October–December',
  4: 'January–March',
};

export function upcomingDueDates(from: Date, count = 5): DueDate[] {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const items: DueDate[] = [];

  for (let offset = 0; offset < 13; offset++) {
    const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const y = first.getFullYear();
    const m = first.getMonth();
    const prev = MONTHS[(m + 11) % 12];
    const add = (day: number, title: string, detail: string) =>
      items.push({ date: new Date(y, m, day), title, detail });

    // TDS for March is due 30 April; every other month, the 7th.
    if (m === 3) add(30, 'TDS deposit', 'Tax deducted in March');
    else add(7, 'TDS deposit', `Tax deducted in ${prev}`);

    add(11, 'GSTR-1', `Sales return for ${prev}, monthly filers`);
    add(20, 'GSTR-3B', `Summary return and GST payment for ${prev}, monthly filers`);

    if (ADVANCE_TAX[m]) add(15, 'Advance tax', ADVANCE_TAX[m]);

    if (TDS_RETURN_QUARTER[m] !== undefined) {
      add(31, 'TDS returns', `24Q and 26Q for ${TDS_RETURN_QUARTER[m]}`);
    }

    if (m === 6) add(31, 'Income tax return', 'Individuals and businesses that don’t need an audit');
    if (m === 8) add(30, 'Tax audit report', 'Form 3CA/3CB with 3CD under Section 44AB');
    if (m === 9) add(31, 'Income tax return', 'Businesses that need a tax audit');
    if (m === 11) {
      const fy = `${y - 1}–${String(y % 100).padStart(2, '0')}`;
      add(31, 'GSTR-9 annual return', `GST annual return for ${fy}`);
    }
  }

  return items
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, count);
}

export function daysUntil(date: Date, from: Date): number {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((date.getTime() - today.getTime()) / 86_400_000);
}

export function relativeLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

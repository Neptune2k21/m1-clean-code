const NEVER_REVIEWED = 'Jamais revue';

/** Shows an API date (YYYY-MM-DD) as a French calendar date. */
export function reviewDateLabel(date: string | null | undefined): string {
  if (!date) {
    return NEVER_REVIEWED;
  }

  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

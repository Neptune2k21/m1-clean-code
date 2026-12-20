const PERCENT = 100;
const percentFormat = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
});

/** Shows a deviation rate as a percentage: 0.2 → « 20 % », 1/3 → « 33,3 % ». */
export function deviationLabel(deviationRate: number): string {
  return `${percentFormat.format(deviationRate * PERCENT)} %`;
}

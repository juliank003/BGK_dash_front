export function formatMoney(amount: number | string | null | undefined, currency = 'USD'): string {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatSyp(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return 'â€”';
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(amount))} SYP`;
}

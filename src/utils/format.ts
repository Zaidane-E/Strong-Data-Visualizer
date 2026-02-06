// Formats a number according to French locale with specified decimal places
export function formatNumber(
  value: number,
  options?: {
    decimals?: number
  }
) {
  const { decimals = 0 } = options ?? {}

  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

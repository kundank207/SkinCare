export function formatPrice(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDiscountPercent(price, discountPrice) {
  if (!discountPrice || Number(discountPrice) >= Number(price)) return 0;
  return Math.round(((Number(price) - Number(discountPrice)) / Number(price)) * 100);
}

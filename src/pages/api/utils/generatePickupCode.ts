export function generatePickupCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

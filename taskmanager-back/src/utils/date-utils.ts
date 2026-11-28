export function isExpirationDatePassed(expirationDate: Date): boolean {
  const currentDate: Date = new Date();
  return currentDate > expirationDate;
}

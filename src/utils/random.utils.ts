export function randomString(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function randomEmail(): string {
  // Use a real domain with MX records so the app's email validator accepts it.
  // Letter_opener captures all outbound mail server-side — no real email is sent.
  return `playwright.test.${Date.now()}@gmail.com`;
}

export function randomAlertName(): string {
  return `Alert_${randomString(6)}`;
}

export function randomCity(): string {
  const cities = ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Nha Trang', 'Hue'];
  return cities[Math.floor(Math.random() * cities.length)];
}

export function randomPrice(min = 100_000, max = 2_000_000): number {
  return Math.floor(Math.random() * (max - min) + min);
}

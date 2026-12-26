/**
 * Lesson 25 - WebSockets with page.routeWebSocket.
 *
 * page.route does not see WebSocket messages. routeWebSocket does: the test
 * becomes the server, so it decides what arrives and when.
 *
 * Page: /live. Run only this lesson:  npx playwright test tests/25-websockets
 */
import type { WebSocketRoute } from '@playwright/test';
import { expect, test } from '../../fixtures/site';

const PRICES = '**/ws/prices';

test('the test is the server: it answers the subscription', async ({ page }) => {
  const received: string[] = [];
  // Register before goto: the page connects while it loads.
  await page.routeWebSocket(PRICES, (ws) => {
    ws.onMessage((message) => {
      received.push(String(message));
      ws.send(JSON.stringify({ price: '12.50' }));
    });
  });
  await page.goto('/live');
  await expect(page.locator('#price')).toHaveText('12.50');
  expect(received).toEqual([JSON.stringify({ subscribe: 'coffee' })]);
});

test('the server pushes without being asked', async ({ page }) => {
  let server: WebSocketRoute | undefined;
  await page.routeWebSocket(PRICES, (ws) => {
    server = ws;
  });
  await page.goto('/live');
  await expect(page.getByRole('status')).toHaveText('connected');
  server!.send(JSON.stringify({ price: '1.00' }));
  await expect(page.locator('#price')).toHaveText('1.00');
  server!.send(JSON.stringify({ price: '2.00' }));
  await expect(page.locator('#price')).toHaveText('2.00');
});

test('a click sends a message', async ({ page }) => {
  const received: string[] = [];
  await page.routeWebSocket(PRICES, (ws) => ws.onMessage((m) => void received.push(String(m))));
  await page.goto('/live');
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect.poll(() => received).toContain(JSON.stringify({ refresh: true }));
});

test('the server hangs up: the page must say so', async ({ page }) => {
  await page.routeWebSocket(PRICES, (ws) => ws.onMessage(() => ws.close()));
  await page.goto('/live');
  await expect(page.getByRole('status')).toHaveText('disconnected');
  await expect(page.getByRole('button', { name: 'Refresh' })).toBeDisabled();
});

test('no mock: there is no server, and the page copes', async ({ page }) => {
  await page.goto('/live');
  await expect(page.getByRole('status')).toHaveText('disconnected');
});

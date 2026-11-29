import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTestServer, postJson } from './testServer';

process.env.NODE_ENV = 'production';
process.env.ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_PASSWORD = 'test-admin-password-5924';
process.env.ADMIN_TOKEN_SECRET = 'test-only-signing-secret-1234567890';
process.env.RESEND_API_KEY = 'test-resend-key';
process.env.RESEND_FROM_EMAIL = 'WanderLocal <tickets@example.test>';

const booking = {
  id: 'test-booking',
  reference: 'WL-123456',
  tourId: 'test-tour',
  guideId: 'test-guide',
  touristName: 'Taylor Tourist',
  touristEmail: 'taylor@example.test',
  spots: 2,
  totalAmount: 70,
  paymentStatus: 'paid',
  transactionId: 'TXN-test',
  cardLast4: '4242',
  createdAt: new Date().toISOString(),
};

const bookingRequest = {
  ...booking,
  paymentStatus: 'unpaid',
  requestStatus: 'pending',
};

const tour = {
  id: 'test-tour',
  title: 'Test City Walk',
  city: 'Paris',
  meetingPoint: 'City Hall',
  startAt: new Date(Date.now() + 86_400_000).toISOString(),
  durationMinutes: 120,
  price: 35,
};

const guide = {
  id: 'test-guide',
  name: 'Test Guide',
  email: 'guide@example.test',
};

async function interceptResend<T>(run: (sentMessages: Array<Record<string, any>>) => Promise<T>): Promise<T> {
  const originalFetch = globalThis.fetch;
  const sentMessages: Array<Record<string, any>> = [];
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === 'https://api.resend.com/emails') {
      sentMessages.push(JSON.parse(String(init?.body)) as Record<string, any>);
      return new Response('Resend unavailable', { status: 503 });
    }
    return originalFetch(input, init);
  };
  try {
    return await run(sentMessages);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test('booking confirmation and guide notification failures do not fail booking email delivery', async t => {
  await interceptResend(async sentMessages => {
    const server = await createTestServer();
    t.after(server.close);

    const response = await postJson(`${server.baseUrl}/api/notifications/booking`, { booking, tour, guide });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal(sentMessages.length, 2);

    const touristEmail = sentMessages.find(message => message.to[0] === booking.touristEmail);
    assert.ok(touristEmail);
    assert.match(touristEmail.html, /cid:wanderlocal-ticket-qr/);
    assert.match(touristEmail.html, /Add to Calendar/);
    assert.equal(touristEmail.attachments[0].content_id, 'wanderlocal-ticket-qr');
    assert.equal(sentMessages.some(message => message.to[0] === guide.email), true);
  });
});

test('booking requests notify both the traveler and selected guide without reserving or charging spots', async t => {
  await interceptResend(async sentMessages => {
    const server = await createTestServer();
    t.after(server.close);

    const response = await postJson(`${server.baseUrl}/api/notifications/booking-request`, {
      booking: bookingRequest,
      tour,
      guide,
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal(sentMessages.length, 2);

    const travelerEmail = sentMessages.find(message => message.to[0] === booking.touristEmail);
    const guideEmail = sentMessages.find(message => message.to[0] === guide.email);
    assert.ok(travelerEmail);
    assert.match(travelerEmail.html, /not a confirmed booking/i);
    assert.match(travelerEmail.html, /not be charged/i);
    assert.ok(guideEmail);
    assert.match(guideEmail.html, /accept or decline/i);
  });
});

test('guide decisions notify the traveler and tolerate email provider failures', async t => {
  await interceptResend(async sentMessages => {
    const server = await createTestServer();
    t.after(server.close);

    for (const status of ['accepted', 'declined'] as const) {
      const response = await postJson(`${server.baseUrl}/api/notifications/booking-status`, {
        booking: { ...bookingRequest, requestStatus: status },
        tour,
        guide,
        status,
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { success: true });
    }

    assert.equal(sentMessages.length, 2);
    assert.match(sentMessages[0].html, /accepted/i);
    assert.match(sentMessages[0].html, /complete payment/i);
    assert.match(sentMessages[1].html, /declined/i);
    assert.match(sentMessages[1].html, /not been charged/i);
  });
});

test('guide receives an approval or suspension email and provider errors stay non-fatal', async t => {
  await interceptResend(async sentMessages => {
    const server = await createTestServer();
    t.after(server.close);

    const login = await postJson(`${server.baseUrl}/api/admin/login`, {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    assert.equal(login.status, 200);
    const { token } = await login.json() as { token: string };
    const response = await postJson(
      `${server.baseUrl}/api/admin/tour-status-notification`,
      { tour, guide, status: 'approved' },
      token,
    );
    assert.equal(response.status, 200);
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to[0], guide.email);
    assert.match(sentMessages[0].subject, /approved/);
  });
});

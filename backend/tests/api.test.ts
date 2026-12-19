import assert from 'node:assert/strict';
import crypto from 'crypto';
import { after, before, test } from 'node:test';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';
import { Express } from 'express';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { testInbox } from '../src/utils/mailer';
import { seedDatabase } from '../src/scripts/seed';
import { Order } from '../src/modules/orders/order.model';
import { Product } from '../src/modules/products/product.model';
import { orderService } from '../src/modules/orders/order.service';
import { signaturesMatch } from '../src/modules/payments/razorpay';

let replset: MongoMemoryReplSet;
let app: Express;

before(async () => {
  replset = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await connectDatabase(replset.getUri());
  const { createApp } = await import('../src/app');
  app = createApp();
  await seedDatabase();
});

after(async () => {
  await disconnectDatabase();
  if (replset) await replset.stop();
});

test('razorpay signature check accepts the matching hmac', () => {
  const signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '').update('order_1|pay_1').digest('hex');
  assert.equal(signaturesMatch('order_1', 'pay_1', signature), true);
  assert.equal(signaturesMatch('order_1', 'pay_1', 'deadbeef'), false);
});

test('admin login, customer otp signup, order payment, stock and tracking', async () => {
  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@richfarmauyurveda.com', password: 'Admin@1234' });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.data.accessToken as string;

  const created = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name_en: 'Test Churna',
      name_hi: 'टेस्ट',
      description_en: 'Test product',
      description_hi: '',
      category: 'digestive',
      price: 300,
      mrp: 350,
      stock: 4,
      images: ['https://example.com/churna.jpg'],
      benefits: ['Digestion'],
      is_active: true,
    });
  assert.equal(created.status, 201);
  const productId = created.body.data.id as string;

  const publicList = await request(app).get('/api/products');
  assert.equal(publicList.status, 200);
  assert.equal(publicList.body.data.some((item: { id: string }) => item.id === productId), true);

  testInbox.length = 0;
  const register = await request(app).post('/api/auth/register').send({
    name: 'Asha Sharma',
    phone: '9999999999',
    email: 'asha@example.com',
    password: 'secret1',
  });
  assert.equal(register.status, 201);
  const code = testInbox.at(-1)?.text.match(/\b(\d{6})\b/)?.[1];
  assert.ok(code);

  const verified = await request(app).post('/api/auth/verify-otp').send({ email: 'asha@example.com', otp: code });
  assert.equal(verified.status, 200);
  const customerToken = verified.body.data.accessToken as string;
  assert.equal(verified.body.data.profile.is_admin, false);

  const forbidden = await request(app).get('/api/orders').set('Authorization', `Bearer ${customerToken}`);
  assert.equal(forbidden.status, 403);

  const orderResponse = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      items: [{ product_id: productId, qty: 2 }],
      coupon_code: 'AYUR15',
      customer_info: {
        name: 'Asha Sharma',
        phone: '9999999999',
        email: 'asha@example.com',
        address: '12 Farm Road',
        pincode: '302001',
        city: 'Jaipur',
        state: 'Rajasthan',
      },
    });
  assert.equal(orderResponse.status, 201);
  assert.equal(orderResponse.body.data.subtotal, 600);
  assert.equal(orderResponse.body.data.discount, 90);
  assert.equal(orderResponse.body.data.total, 510);
  const orderId = orderResponse.body.data.order_id as string;

  const stranger = await request(app).get(`/api/orders/track/${orderId}`);
  assert.equal(stranger.status, 200);
  assert.equal(stranger.body.data.customer_info.name, 'Asha Sharma');
  assert.equal(stranger.body.data.customer_info.phone, '');
  assert.equal(stranger.body.data.customer_info.address, '');

  const owner = await request(app).get(`/api/orders/track/${orderId}`).set('Authorization', `Bearer ${customerToken}`);
  assert.equal(owner.body.data.customer_info.phone, '9999999999');
  assert.equal(owner.body.data.customer_info.address, '12 Farm Road');

  await Order.updateOne({ order_id: orderId }, { razorpay_order_id: 'order_test_1' });
  await orderService.confirmPayment(orderId, {
    razorpayOrderId: 'order_test_1',
    razorpayPaymentId: 'pay_test_1',
    razorpaySignature: 'sig_test_1',
  });

  const product = await Product.findById(productId);
  assert.equal(product?.stock, 2);
  const paid = await Order.findOne({ order_id: orderId });
  assert.equal(paid?.payment_status, 'paid');
  assert.equal(paid?.status, 'Confirmed');

  const coupon = await request(app).post('/api/coupons/validate').send({ code: 'ayur15', subtotal: 100 });
  assert.equal(coupon.status, 400);
  assert.match(coupon.body.message, /Minimum order/);
});

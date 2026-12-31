import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateCredentials, generatePassword } from '../src/credentials.js';

test('passwords have the requested length and every character class', () => {
  for (const length of [12, 16, 64]) {
    for (let i = 0; i < 200; i += 1) {
      const password = generatePassword(length);
      assert.equal(password.length, length);
      assert.match(password, /^[a-zA-Z][a-zA-Z2-9@]*$/);
      for (const rule of [/[a-z]/, /[A-Z]/, /[2-9]/, /@/]) assert.match(password, rule);
      assert.doesNotMatch(password, /[lIO]/);
    }
  }
});

test('passwords do not repeat', () => {
  assert.equal(new Set(Array.from({ length: 1000 }, () => generatePassword())).size, 1000);
});

test('rejects unsupported password lengths', () => {
  for (const length of [11, 65, 12.5, NaN, Infinity, '16']) {
    assert.throws(() => generatePassword(length), /Password length/);
  }
});

test('creates one account per role, each with its own password', () => {
  const accounts = generateCredentials({ roles: ['Admin', ' health-worker '] });
  assert.deepEqual(
    accounts.map(({ role, email }) => ({ role, email })),
    [
      { role: 'admin', email: 'admin.demo@example.com' },
      { role: 'health-worker', email: 'health-worker.demo@example.com' },
    ],
  );
  assert.notEqual(accounts[0].password, accounts[1].password);
});

test('can share one password', () => {
  const [first, second] = generateCredentials({ samePassword: true });
  assert.equal(first.password, second.password);
});

test('rejects invalid, empty and repeated roles', () => {
  for (const role of ['', '1st', 'a_b', 'a--b', 'a-', 'x\nEVIL=1', 'a'.repeat(33)]) {
    assert.throws(() => generateCredentials({ roles: [role] }), /Invalid role/);
  }
  assert.throws(() => generateCredentials({ roles: [] }), /At least one role/);
  assert.throws(() => generateCredentials({ roles: ['admin', 'ADMIN'] }), /repeated/);
});

test('accepts only reserved domains', () => {
  for (const domain of ['example.org', 'shop.test', 'my-app.example.com', 'Shop.Example']) {
    assert.ok(generateCredentials({ domain })[0].email.endsWith(`@${domain.toLowerCase()}`));
  }
  for (const domain of ['gmail.com', 'notexample.com', 'example.com.evil.io', '-a.test', '.test', 'a.test\n', '']) {
    assert.throws(() => generateCredentials({ domain }), /not reserved/);
  }
});

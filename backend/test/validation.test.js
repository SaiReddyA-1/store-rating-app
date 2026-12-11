import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateRegister,
  validateRating,
  validateUpdatePassword,
} from '../src/middleware/validateInput.js';

// Runs a validator chain array the way Express would and reports the outcome.
const runChain = async (chain, req) => {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  let passed = false;
  for (const step of chain) {
    let advanced = false;
    await step(req, res, () => (advanced = true));
    if (!advanced) return { passed: false, res };
    passed = true;
  }
  return { passed, res };
};

const validUser = {
  name: 'A Perfectly Valid Name Here',
  address: '12 Market Street, Hyderabad',
  email: 'user@example.com',
  password: 'Passw0rd!',
};

const fieldsOf = (res) => res.body.errors.map((e) => e.field);

test('signup accepts a valid body', async () => {
  const { passed } = await runChain(validateRegister, { body: { ...validUser } });
  assert.equal(passed, true);
});

test('signup rejects names outside 20 to 60 characters', async () => {
  for (const name of ['Too short', 'x'.repeat(61)]) {
    const { passed, res } = await runChain(validateRegister, { body: { ...validUser, name } });
    assert.equal(passed, false);
    assert.equal(res.statusCode, 400);
    assert.ok(fieldsOf(res).includes('name'));
  }
});

test('signup rejects addresses over 400 characters', async () => {
  const { res } = await runChain(validateRegister, {
    body: { ...validUser, address: 'a'.repeat(401) },
  });
  assert.equal(res.statusCode, 400);
  assert.ok(fieldsOf(res).includes('address'));
});

test('signup enforces the password policy', async () => {
  const weak = ['Sh0rt!', 'nouppercase1!', 'NoSpecialChar1', 'W'.repeat(17) + '!'];
  for (const password of weak) {
    const { passed, res } = await runChain(validateRegister, { body: { ...validUser, password } });
    assert.equal(passed, false, `expected ${password} to be rejected`);
    assert.ok(fieldsOf(res).includes('password'));
  }
});

test('signup refuses to mint an administrator', async () => {
  const { passed, res } = await runChain(validateRegister, {
    body: { ...validUser, role: 'ADMIN' },
  });
  assert.equal(passed, false);
  assert.ok(fieldsOf(res).includes('role'));
});

test('signup rejects a malformed email', async () => {
  const { res } = await runChain(validateRegister, { body: { ...validUser, email: 'not-an-email' } });
  assert.ok(fieldsOf(res).includes('email'));
});

test('rating must be a whole number from 1 to 5', async () => {
  for (const value of [0, 6, 2.5, 'abc']) {
    const { passed } = await runChain(validateRating, { params: { storeId: 's1' }, body: { value } });
    assert.equal(passed, false, `expected ${value} to be rejected`);
  }
  for (const value of [1, 3, 5]) {
    const { passed } = await runChain(validateRating, { params: { storeId: 's1' }, body: { value } });
    assert.equal(passed, true);
  }
});

test('password update validates the new password, not the current one', async () => {
  const { res } = await runChain(validateUpdatePassword, {
    body: { currentPassword: 'anything', newPassword: 'weak' },
  });
  assert.ok(fieldsOf(res).includes('newPassword'));
  assert.ok(!fieldsOf(res).includes('currentPassword'));
});

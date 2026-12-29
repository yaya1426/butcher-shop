import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AttemptLimiter, visitorKey } from '../src/services/attempt-limiter.ts'

const MINUTE = 60_000

test('allows the limit, then nothing until the oldest attempt leaves the window', () => {
  const limiter = new AttemptLimiter(3, 15 * MINUTE)
  for (const minute of [0, 5, 10]) assert(limiter.tryAttempt('a', minute * MINUTE))
  assert(!limiter.tryAttempt('a', 14.9 * MINUTE))
  assert(limiter.tryAttempt('a', 15 * MINUTE))
  assert(!limiter.tryAttempt('a', 16 * MINUTE))
  assert(limiter.tryAttempt('b', 16 * MINUTE))
})

test('a reset clears only its own key', () => {
  const limiter = new AttemptLimiter(1, MINUTE)
  limiter.tryAttempt('a', 0)
  limiter.tryAttempt('b', 0)
  limiter.reset('a')
  assert(limiter.tryAttempt('a', 1))
  assert(!limiter.tryAttempt('b', 1))
})

test('an IPv6 visitor counts by network, an IPv4 one by address', () => {
  assert.equal(visitorKey('203.0.113.7'), '203.0.113.7')
  assert.equal(visitorKey('::ffff:203.0.113.7'), '::ffff:203.0.113.7')
  const key = '2001:db8:1:2::/64'
  for (const ip of ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2::1', '2001:db8:1:2:ffff::']) {
    assert.equal(visitorKey(ip), key)
  }
  assert.notEqual(visitorKey('2001:db8:1:3::1'), key)
  assert.equal(visitorKey('2001:db8::1'), '2001:db8:0:0::/64')
})

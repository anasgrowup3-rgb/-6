import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTikTokEvent } from './normalize.mjs';

test('normalizes follow event', () => {
  assert.deepEqual(normalizeTikTokEvent('WebcastEvent.FOLLOW', { user: { uniqueId: 'viewer' } }), { type: 'FOLLOW', username: 'viewer' });
});
test('normalizes gift and chat payloads', () => {
  assert.equal(normalizeTikTokEvent('GIFT', { user: { nickname: 'A' }, giftName: 'Rose' }).giftName, 'Rose');
  assert.equal(normalizeTikTokEvent('CHAT', { comment: 'hello' }).comment, 'hello');
});
test('ignores unsupported event names', () => {
  assert.equal(normalizeTikTokEvent('UNKNOWN', {}), null);
});

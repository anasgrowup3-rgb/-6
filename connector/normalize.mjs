export function normalizeTikTokEvent(name, data = {}) {
  const event = String(name || '').toUpperCase();
  const user = data.user || data.userInfo || {};
  const username = user.uniqueId || user.unique_id || user.nickname || 'Viewer';
  if (event.includes('FOLLOW')) return { type: 'FOLLOW', username };
  if (event.includes('SHARE')) return { type: 'SHARE', username };
  if (event.includes('LIKE')) return { type: 'LIKE', username, count: Number(data.likeCount || data.count || 1) };
  if (event.includes('GIFT')) return { type: 'GIFT', username, giftName: data.giftName || data.giftDetails?.giftName || data.gift?.name || 'Mystery Gift' };
  if (event.includes('CHAT') || event.includes('COMMENT')) return { type: 'COMMENT', username, comment: String(data.comment || data.commentText || data.text || '').slice(0, 300) };
  return null;
}

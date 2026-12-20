/* Notifications page controller */

const me = Auth.requireAuth();
if (me) {
  renderNav('notifications');
  const items = DB.get(KEYS.ITEMS, []);
  const notes = DB.get(KEYS.MATCHES, [])
    .filter(m => m.score >= 60)
    .filter(m => {
      const l = items.find(i => i.id === m.lostId);
      const f = items.find(i => i.id === m.foundId);
      return me.isAdmin || (l && l.userId === me.id) || (f && f.userId === me.id);
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const el = document.getElementById('notifList');
  if (!notes.length) {
    el.innerHTML = '<p class="empty">You are all caught up 🎉</p>';
  } else {
    el.innerHTML = notes.map(m => {
      const l = items.find(i => i.id === m.lostId);
      const f = items.find(i => i.id === m.foundId);
      return `<div class="notif">
        <span class="notif-dot"></span>
        <div>
          <strong>Match found: ${m.score}%</strong><br>
          ${l ? l.title : '?'} ↔ ${f ? f.title : '?'}
          <small>${m.reasons}</small>
        </div>
      </div>`;
    }).join('');
  }
}
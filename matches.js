/* Matches page controller */

const me = Auth.requireAuth();
if (me) {
  renderNav('matches');
  const items = DB.get(KEYS.ITEMS, []);
  const all = DB.get(KEYS.MATCHES, []).filter(m => {
    const l = items.find(i => i.id === m.lostId);
    const f = items.find(i => i.id === m.foundId);
    return me.isAdmin || (l && l.userId === me.id) || (f && f.userId === me.id);
  }).sort((a, b) => b.score - a.score);

  const el = document.getElementById('matchesList');
  if (!all.length) {
    el.innerHTML = '<p class="empty">No matches yet.</p>';
  } else {
    el.innerHTML = '<div class="matches-grid">' + all.map(m => {
      const l = items.find(i => i.id === m.lostId);
      const f = items.find(i => i.id === m.foundId);
      return `<div class="match-card">
        <div class="match-card-head">
          <span class="score-big">${m.score}%</span>
          <span class="score-label">Match</span>
        </div>
        <p><strong>Lost:</strong> ${l ? l.title : '?'}</p>
        <p><strong>Found:</strong> ${f ? f.title : '?'}</p>
        <p class="reasons">🔎 ${m.reasons}</p>
        <div class="match-card-actions">
          <a class="btn btn-sm btn-ghost" href="item.html?id=${m.lostId}">View Lost</a>
          <a class="btn btn-sm btn-ghost" href="item.html?id=${m.foundId}">View Found</a>
        </div>
      </div>`;
    }).join('') + '</div>';
  }
}
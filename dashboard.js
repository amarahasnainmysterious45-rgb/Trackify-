try {
  const me = Auth.requireAuth();
  if (!me) window.location.href = 'index.html';
  else {
    renderNav('dashboard');
    const firstName = me.fullName ? me.fullName.split(' ')[0] : 'User';
    document.getElementById('greeting').textContent = `Welcome back, ${firstName} 👋`;

    const allItems = DB.get(KEYS.ITEMS, []);
    const myItems  = allItems.filter(i => i.userId === me.id).reverse();
    const myMatches = DB.get(KEYS.MATCHES, []).filter(m => {
      const l = allItems.find(i => i.id === m.lostId);
      const f = allItems.find(i => i.id === m.foundId);
      return (l && l.userId === me.id) || (f && f.userId === me.id);
    });

    document.getElementById('statsGrid').innerHTML = `
      <div class="stat-card"><span class="stat-ico blue">📋</span><div><h3>${myItems.length}</h3><p>My Reports</p></div></div>
      <div class="stat-card"><span class="stat-ico red">❌</span><div><h3>${myItems.filter(i=>i.reportType==='lost').length}</h3><p>Lost Items</p></div></div>
      <div class="stat-card"><span class="stat-ico green">✅</span><div><h3>${myItems.filter(i=>i.reportType==='found').length}</h3><p>Found Items</p></div></div>
      <div class="stat-card"><span class="stat-ico purple">🎯</span><div><h3>${myMatches.length}</h3><p>Matches</p></div></div>`;

    const itemsEl = document.getElementById('myItems');
    if (!myItems.length) itemsEl.innerHTML = '<p class="empty">No reports yet. <a href="report.html">Create one</a>.</p>';
    else {
      itemsEl.innerHTML = myItems.slice(0, 6).map(i => `
        <a href="item.html?id=${i.id}" class="item-row">
          <span class="badge badge-${i.reportType}">${i.reportType.toUpperCase()}</span>
          <div class="item-main"><strong>${i.title}</strong><small>${i.category} · ${i.color} · ${i.location}</small></div>
          <span class="status status-${i.status}">${i.status}</span>
        </a>`).join('');
    }

    const matchEl = document.getElementById('recentMatches');
    if (!myMatches.length) matchEl.innerHTML = '<p class="empty">No matches yet.</p>';
    else {
      matchEl.innerHTML = myMatches.slice(0, 5).map(m => {
        const l = allItems.find(i => i.id === m.lostId);
        const f = allItems.find(i => i.id === m.foundId);
        return `<div class="match-row">
          <div class="match-score">${m.score}%</div>
          <div><strong>Lost: ${l?l.title:'?'}</strong><br><strong>Found: ${f?f.title:'?'}</strong><small>${m.reasons}</small></div>
        </div>`;
      }).join('');
    }
  }
} catch (err) { console.error(err); }
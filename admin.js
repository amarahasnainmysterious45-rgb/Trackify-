const me = Auth.requireAdmin();
if (me) {
  renderNav('admin');

  const users  = DB.get(KEYS.USERS, []);
  const items  = DB.get(KEYS.ITEMS, []);
  const matches = DB.get(KEYS.MATCHES, []);
  const claims = DB.get(KEYS.CLAIMS, []);

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><span class="stat-ico blue">👥</span><div><h3>${users.length}</h3><p>Users</p></div></div>
    <div class="stat-card"><span class="stat-ico blue">📋</span><div><h3>${items.length}</h3><p>Items</p></div></div>
    <div class="stat-card"><span class="stat-ico red">❌</span><div><h3>${items.filter(i=>i.reportType==='lost').length}</h3><p>Lost</p></div></div>
    <div class="stat-card"><span class="stat-ico green">✅</span><div><h3>${items.filter(i=>i.reportType==='found').length}</h3><p>Found</p></div></div>
    <div class="stat-card"><span class="stat-ico purple">🎯</span><div><h3>${matches.length}</h3><p>Matches</p></div></div>
    <div class="stat-card"><span class="stat-ico orange">⏳</span><div><h3>${claims.filter(c=>c.status==='pending').length}</h3><p>Pending Claims</p></div></div>
    <div class="stat-card"><span class="stat-ico green">🏁</span><div><h3>${items.filter(i=>i.status==='resolved').length}</h3><p>Resolved</p></div></div>`;

  const table = document.getElementById('itemsTable');
  table.innerHTML = `
    <thead><tr><th>ID</th><th>Type</th><th>Title</th><th>Category</th><th>Status</th><th>Reported By</th></tr></thead>
    <tbody>${items.length ? items.map(i => {
      const u = users.find(x => x.id === i.userId);
      return `<tr>
        <td>${i.id}</td>
        <td><span class="badge badge-${i.reportType}">${i.reportType.toUpperCase()}</span></td>
        <td><a href="item.html?id=${i.id}">${i.title}</a></td>
        <td>${i.category}</td>
        <td><span class="status status-${i.status}">${i.status}</span></td>
        <td>${u ? u.fullName : '?'}</td>
      </tr>`;
    }).join('') : '<tr><td colspan="6" class="empty">No items yet</td></tr>'}</tbody>`;

  const cEl = document.getElementById('claimsList');
  if (!claims.length) {
    cEl.innerHTML = '<p class="empty">No claims yet.</p>';
  } else {
    cEl.innerHTML = claims.map(c => {
      const it = items.find(i => i.id === c.itemId);
      const us = users.find(u => u.id === c.userId);
      const btns = c.status === 'pending' ? `
        <button class="btn btn-sm btn-success" data-act="approve" data-id="${c.id}">Approve</button>
        <button class="btn btn-sm btn-danger"  data-act="reject"  data-id="${c.id}">Reject</button>`
        : `<span class="status status-${c.status === 'approved' ? 'resolved' : 'claimed'}">${c.status}</span>`;
      return `<div class="notif">
        <span class="notif-dot"></span>
        <div style="flex:1">
          <strong>${us ? us.fullName : '?'}</strong> claimed <strong>${it ? it.title : '?'}</strong><br>
          <small>Answer: "${c.verificationAnswer}"</small>
          <div style="margin-top:8px;display:flex;gap:6px">${btns}</div>
        </div>
      </div>`;
    }).join('');

    cEl.querySelectorAll('button[data-act]').forEach(b => {
      b.addEventListener('click', () => {
        const id = Number(b.dataset.id);
        const act = b.dataset.act;
        const claim = DB.get(KEYS.CLAIMS, []).find(x => x.id === id);
        DB.update(KEYS.CLAIMS, id, { status: act === 'approve' ? 'approved' : 'rejected' });
        if (act === 'approve') {
          DB.update(KEYS.ITEMS, claim.itemId, { status: 'resolved' });
        }
        flash(`Claim ${act}d.`, 'success');
        setTimeout(() => location.reload(), 600);
      });
    });
  }
}
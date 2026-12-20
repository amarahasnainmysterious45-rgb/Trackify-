/* ============================================
   TRACKIFY – Item Detail Controller
   ============================================ */

const me = Auth.requireAuth();

if (me) {
  renderNav(''); // Navbar load karein
  
  // URL se item ka ID nikaalein (e.g., item.html?id=12345)
  const urlParams = new URLSearchParams(location.search);
  const id = Number(urlParams.get('id'));
  
  const items = DB.get(KEYS.ITEMS, []);
  const item = items.find(i => i.id === id);

  if (!item) {
    document.getElementById('itemHeader').innerHTML = '<p class="empty" style="margin-top:50px; font-size:20px;">❌ Item not found. It may have been deleted.</p>';
  } else {
    // 1. Render Page Header
    document.getElementById('itemHeader').innerHTML = `
      <header class="page-header">
        <span class="badge badge-${item.reportType}">${item.reportType.toUpperCase()}</span>
        <h1>${item.title}</h1>
        <p>${item.category} &middot; ${item.color} &middot; ${item.location} &middot; ${item.date}</p>
      </header>`;

    // 2. Render Item Details (Left Panel)
    const owner = DB.get(KEYS.USERS, []).find(u => u.id === item.userId);
    const claims = DB.get(KEYS.CLAIMS, []).filter(c => c.itemId === item.id);
    const myClaim = claims.find(c => c.userId === me.id);

    let detailHtml = '';
    if (item.image) {
      detailHtml += `<img src="${item.image}" class="detail-img" alt="Item Image">`;
    }
    
    detailHtml += `
      <p style="margin-bottom:16px; font-size:16px;">${item.description}</p>
      <p><strong>Status:</strong> <span class="status status-${item.status}">${item.status.toUpperCase()}</span></p>
      <p><strong>Reported by:</strong> ${owner ? owner.fullName : 'Unknown'}</p>`;

    // Agar Found item hai aur aap owner nahi hain, toh Claim form dikhayein
    if (item.reportType === 'found' && item.status === 'open' && item.userId !== me.id) {
      detailHtml += `<hr><h3>Claim this item</h3>`;
      
      if (myClaim) {
        // Agar pehle se claim kiya hai
        const statusClass = myClaim.status === 'approved' ? 'resolved' : 'claimed';
        detailHtml += `<p class="flash flash-success">Your claim is <strong><span class="status status-${statusClass}">${myClaim.status.toUpperCase()}</span></strong>.</p>`;
      } else {
        // Claim form
        detailHtml += `
          <form id="claimForm" class="auth-form">
            <label>Prove ownership (Enter unique details not listed above)
              <textarea id="verifyText" rows="3" required placeholder="e.g. It has a small scratch on the back..."></textarea>
            </label>
            <button type="submit" class="btn btn-primary">Submit Claim Request</button>
          </form>`;
      }
    }
    
    document.getElementById('itemDetail').innerHTML = detailHtml;

    // Claim Form Submit Handle karein
    const claimForm = document.getElementById('claimForm');
    if (claimForm) {
      claimForm.addEventListener('submit', e => {
        e.preventDefault();
        DB.push(KEYS.CLAIMS, {
          itemId: item.id, 
          userId: me.id,
          verificationAnswer: document.getElementById('verifyText').value.trim(),
          status: 'pending',
          createdAt: new Date().toISOString()
        });
        flash('Claim submitted successfully. Admin will verify shortly.', 'success');
        setTimeout(() => location.reload(), 800);
      });
    }

    // 3. Render AI Matches (Right Panel)
    const allMatches = DB.get(KEYS.MATCHES, []);
    const itemMatches = allMatches.filter(m => m.lostId === item.id || m.foundId === item.id)
                                  .sort((a, b) => b.score - a.score);

    let matchesHtml = `<div class="card-head"><h2>AI Matches (${itemMatches.length})</h2></div>`;
    
    if (itemMatches.length === 0) {
      matchesHtml += '<p class="empty">No matches found yet.</p>';
    } else {
      matchesHtml += itemMatches.map(m => {
        // Match mein se doosre item ka ID nikaalein
        const otherId = m.lostId === item.id ? m.foundId : m.lostId;
        const otherItem = items.find(i => i.id === otherId);
        
        return `
          <div class="match-row">
            <div class="match-score">${m.score}%</div>
            <div>
              <a href="item.html?id=${otherId}"><strong>${otherItem ? otherItem.title : 'Unknown Item'}</strong></a>
              <small>${m.reasons}</small>
            </div>
          </div>`;
      }).join('');
    }
    
    document.getElementById('itemMatches').innerHTML = matchesHtml;
  }
}
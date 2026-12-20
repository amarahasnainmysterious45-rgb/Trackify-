/* ============================================
   TRACKIFY – AI Matching Engine (pure JS)
   ============================================ */

function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/).filter(w => w.length > 2);
}

function tfidfCosine(textA, textB) {
  const a = tokenize(textA), b = tokenize(textB);
  if (!a.length || !b.length) return 0;
  const vocab = [...new Set([...a, ...b])];
  const vec = tokens => {
    const m = {};
    vocab.forEach(w => m[w] = 0);
    tokens.forEach(t => m[t] = (m[t] || 0) + 1);
    vocab.forEach(w => m[w] = m[w] / tokens.length);
    return m;
  };
  const va = vec(a), vb = vec(b);
  let dot = 0, na = 0, nb = 0;
  vocab.forEach(w => { dot += va[w] * vb[w]; na += va[w] ** 2; nb += vb[w] ** 2; });
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function computeMatch(lost, found) {
  const reasons = [];
  let score = 0;

  // 1. Text similarity (max 50)
  const lostText = `${lost.title} ${lost.description} ${lost.category} ${lost.color}`;
  const foundText = `${found.title} ${found.description} ${found.category} ${found.color}`;
  const sim = tfidfCosine(lostText, foundText);
  score += sim * 50;
  if (sim > 0.15) reasons.push(`Text similarity ${Math.round(sim * 100)}%`);

  // 2. Category (max 20)
  if ((lost.category || '').toLowerCase() === (found.category || '').toLowerCase()) {
    score += 20; reasons.push(`Same category (${lost.category})`);
  }

  // 3. Colour (max 15)
  if ((lost.color || '').toLowerCase().trim() === (found.color || '').toLowerCase().trim()) {
    score += 15; reasons.push(`Same colour (${lost.color})`);
  }

  // 4. Location (max 10)
  const ll = (lost.location || '').toLowerCase().trim();
  const fl = (found.location || '').toLowerCase().trim();
  if (ll && ll === fl) { score += 10; reasons.push(`Same location (${lost.location})`); }
  else if (ll.split(/\s+/).some(w => w.length > 3 && fl.includes(w))) {
    score += 5; reasons.push('Similar location mentioned');
  }

  // 5. Date proximity (max 5)
  const dl = new Date(lost.date), df = new Date(found.date);
  if (!isNaN(dl) && !isNaN(df)) {
    const days = Math.abs((df - dl) / 86400000);
    if (days <= 3) { score += 5; reasons.push(`Reported ${Math.round(days)} day(s) apart`); }
    else if (days <= 14) { score += 2; reasons.push(`Reported ${Math.round(days)} days apart`); }
  }

  return { score: Math.min(100, Math.round(score)), reasons };
}

function runMatching(newItem) {
  const items = DB.get(KEYS.ITEMS, []);
  const opposite = newItem.reportType === 'lost' ? 'found' : 'lost';
  const candidates = items.filter(i =>
    i.reportType === opposite && i.id !== newItem.id && i.status === 'open');
  const existing = DB.get(KEYS.MATCHES, []);
  const created = [];

  candidates.forEach(cand => {
    const lost = newItem.reportType === 'lost' ? newItem : cand;
    const found = newItem.reportType === 'found' ? newItem : cand;
    const { score, reasons } = computeMatch(lost, found);
    if (score < 40) return;

    const dupe = existing.find(m =>
      (m.lostId === lost.id && m.foundId === found.id) ||
      (m.lostId === found.id && m.foundId === lost.id));
    if (dupe) return;

    created.push(DB.push(KEYS.MATCHES, {
      lostId: lost.id, foundId: found.id,
      score, reasons: reasons.join('; '),
      createdAt: new Date().toISOString(),
      notified: false
    }));
  });
  return created;
}
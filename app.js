// ========== TRACKIFY CORE & AUTH ==========

const DB = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
    catch { return fallback; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  push(key, val) {
    const arr = DB.get(key, []);
    val.id = val.id || Date.now() + Math.floor(Math.random() * 1000);
    arr.push(val);
    DB.set(key, arr);
    return val;
  },
  update(key, id, patch) {
    const arr = DB.get(key, []);
    const i = arr.findIndex(x => x.id === id);
    if (i > -1) { arr[i] = { ...arr[i], ...patch }; DB.set(key, arr); }
    return arr[i];
  }
};

const KEYS = {
  USERS: 'trackify_users',
  ITEMS: 'trackify_items',
  MATCHES: 'trackify_matches',
  CLAIMS: 'trackify_claims',
  SESSION: 'trackify_session'
};

// Local file hashing (works perfectly without server)
async function hashPassword(pw) {
  let hash = 0;
  for (let i = 0; i < pw.length; i++) {
    const char = pw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'hash_' + Math.abs(hash).toString(16);
}

const Auth = {
  async register({ fullName, studentId, email, password }) {
    const users = DB.get(KEYS.USERS, []);
    
    if (users.find(u => u.email === email.toLowerCase() || u.studentId === studentId)) {
      throw new Error('Email or Student ID already exists');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }
    
    // SIRF YEH EMAIL ADMIN BANEGI
    const isAdminAccount = (email.toLowerCase() === 'admin@trackify.com');

    const user = {
      id: Date.now(),
      fullName, 
      studentId,
      email: email.toLowerCase(),
      passwordHash: await hashPassword(password),
      isAdmin: isAdminAccount, 
      createdAt: new Date().toISOString()
    };
    
    DB.push(KEYS.USERS, user);
    return user;
  },

  async login(email, password) {
    const users = DB.get(KEYS.USERS, []);
    const user = users.find(u => u.email === email.toLowerCase());
    if (!user) throw new Error('Invalid email or password');
    
    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) throw new Error('Invalid email or password');
    
    DB.set(KEYS.SESSION, { userId: user.id, loggedInAt: Date.now() });
    return user;
  },

  currentUser() {
    const s = DB.get(KEYS.SESSION, null);
    if (!s) return null;
    return DB.get(KEYS.USERS, []).find(u => u.id === s.userId) || null;
  },

  logout() {
    localStorage.removeItem(KEYS.SESSION);
    window.location.href = 'index.html';
  },

  requireAuth() {
    const u = Auth.currentUser();
    if (!u) { window.location.href = 'index.html'; return null; }
    return u;
  },

  requireAdmin() {
    const u = Auth.requireAuth();
    if (u && !u.isAdmin) { 
      alert('Access Denied: Admin only area'); 
      window.location.href = 'dashboard.html'; 
      return null; 
    }
    return u;
  }
};

function flash(message, type = 'success') {
  let c = document.getElementById('flash-container');
  if (!c) { alert(message); return; }
  const div = document.createElement('div');
  div.className = `flash flash-${type}`;
  div.textContent = message;
  c.appendChild(div);
  setTimeout(() => div.remove(), 4000);
}

function renderNav(active) {
  const u = Auth.currentUser();
  if (!u) return;
  const nav = document.getElementById('navbar');
  if (!nav) return;
  
  // AGAR ADMIN HAI, TOH SIRF ADMIN PANEL DIKHAO
  if (u.isAdmin) {
    nav.innerHTML = `
      <div class="nav-inner">
        <a href="admin.html" class="brand">🔍 TRACKIFY (Admin)</a>
        <div class="nav-links">
          <a href="admin.html" class="${active==='admin'?'active':''}">Admin Panel</a>
          <a href="#" id="logoutBtn" class="btn-logout">Logout</a>
        </div>
      </div>`;
  } else {
    // AGAR STUDENT HAI, TOH STUDENT LINKS DIKHAO (NO ADMIN LINK)
    nav.innerHTML = `
      <div class="nav-inner">
        <a href="dashboard.html" class="brand">🔍 TRACKIFY</a>
        <div class="nav-links">
          <a href="dashboard.html" class="${active==='dashboard'?'active':''}">Dashboard</a>
          <a href="report.html" class="${active==='report'?'active':''}">Report Item</a>
          <a href="matches.html" class="${active==='matches'?'active':''}">Matches</a>
          <a href="notifications.html" class="${active==='notifications'?'active':''}">🔔 Notifications</a>
          <a href="#" id="logoutBtn" class="btn-logout">Logout</a>
        </div>
      </div>`;
  }
    
  document.getElementById('logoutBtn').addEventListener('click', e => {
    e.preventDefault(); Auth.logout();
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    if (file.size > 5 * 1024 * 1024) return reject(new Error('Image must be under 5MB'));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
/* ══════════════════════════════════════════════════════════
   APEX GYM CRM — crm.js
   DB · Seed · Members · Attendance · Plans · Payments · Analytics
══════════════════════════════════════════════════════════ */
'use strict';

/* ─── KEYS ─── */
const K = { members: 'apex_members', plans: 'apex_plans', att: 'apex_att', pay: 'apex_pay', seeded: 'apex_crm_v1' };

/* ─── DB ─── */
const DB = {
  get: k => JSON.parse(localStorage.getItem(k) || '[]'),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  add: (k, item) => { const a = DB.get(k); a.push(item); DB.set(k, a); return item; },
  upd: (k, id, u) => DB.set(k, DB.get(k).map(x => x.id === id ? { ...x, ...u } : x)),
  del: (k, id) => DB.set(k, DB.get(k).filter(x => x.id !== id)),
  find: (k, id) => DB.get(k).find(x => x.id === id)
};

/* ─── UTILS ─── */
const uid = () => '_' + Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().split('T')[0];
const nowT = () => new Date().toTimeString().slice(0, 5);
const inits = n => n.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const fmtD = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtM = n => '₹' + Number(n).toLocaleString('en-IN');
const last6 = () => { const r = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); r.push({ lbl: d.toLocaleString('en-IN', { month: 'short' }), key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }); } return r; };

/* ─── SEED DEMO DATA ─── */
function seed() {
  if (localStorage.getItem(K.seeded)) return;
  const plans = [
    { id: 'P1', name: 'Basic', price: 1500, duration: 'Monthly', features: ['Gym Floor Access', 'Locker Room', '2 Group Classes/Week'] },
    { id: 'P2', name: 'Pro', price: 3000, duration: 'Monthly', features: ['Unlimited Gym Access', 'All Group Classes', '2 PT Sessions/Month', 'Nutrition Guidance'] },
    { id: 'P3', name: 'Elite', price: 5000, duration: 'Monthly', features: ['24/7 Access', 'Weekly PT Sessions', 'Custom Meal Plan', 'Priority Booking'] }
  ];
  DB.set(K.plans, plans);

  const members = [
    { id: 'M1', name: 'Rahul Sharma', email: 'rahul@email.com', phone: '9876543210', planId: 'P2', joinDate: '2024-01-10', status: 'active' },
    { id: 'M2', name: 'Priya Patel', email: 'priya@email.com', phone: '9876543211', planId: 'P3', joinDate: '2024-01-15', status: 'active' },
    { id: 'M3', name: 'Amit Kumar', email: 'amit@email.com', phone: '9876543212', planId: 'P1', joinDate: '2024-02-01', status: 'active' },
    { id: 'M4', name: 'Sneha Reddy', email: 'sneha@email.com', phone: '9876543213', planId: 'P2', joinDate: '2024-02-10', status: 'active' },
    { id: 'M5', name: 'Vikram Singh', email: 'vikram@email.com', phone: '9876543214', planId: 'P1', joinDate: '2024-03-01', status: 'expired' },
    { id: 'M6', name: 'Kavya Nair', email: 'kavya@email.com', phone: '9876543215', planId: 'P3', joinDate: '2024-02-20', status: 'active' },
    { id: 'M7', name: 'Arjun Mehta', email: 'arjun@email.com', phone: '9876543216', planId: 'P2', joinDate: '2024-03-05', status: 'paused' }
  ];
  DB.set(K.members, members);

  const ids = ['M1', 'M2', 'M3', 'M4', 'M6'], att = [];
  for (let d = 6; d >= 0; d--) {
    const dt = new Date(); dt.setDate(dt.getDate() - d);
    const ds = dt.toISOString().split('T')[0];
    ids.slice(0, Math.floor(Math.random() * 3) + 2).forEach(mid => {
      att.push({ id: uid(), memberId: mid, date: ds, checkIn: `0${Math.floor(Math.random() * 3) + 7}:${['00', '15', '30', '45'][Math.floor(Math.random() * 4)]}`, checkOut: null });
    });
  }
  DB.set(K.att, att);

  let inv = 1; const pay = [];
  members.forEach(m => {
    const p = plans.find(x => x.id === m.planId); if (!p) return;
    for (let i = 2; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
      const dd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-28`;
      const isPaid = !(m.status === 'expired' && i === 0);
      pay.push({ id: uid(), invoiceNo: `INV-${String(inv++).padStart(3, '0')}`, memberId: m.id, planId: p.id, amount: p.price, date: ds, dueDate: dd, status: isPaid ? 'paid' : 'pending', paidDate: isPaid ? ds : null });
    }
  });
  DB.set(K.pay, pay);
  localStorage.setItem(K.seeded, '1');
}

/* ─── TOAST ─── */
function toast(msg, type = 'info') {
  const c = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : '⚡'}</span>${msg}`;
  c.appendChild(el);
  setTimeout(() => { el.style.cssText = 'opacity:0;transform:translateX(40px);transition:.3s'; setTimeout(() => el.remove(), 350); }, 2800);
}

/* ─── MODAL ─── */
const M = {
  open(id) {
    document.getElementById('modal-overlay').classList.add('show');
    const m = document.getElementById(id); m.style.display = 'block';
    requestAnimationFrame(() => m.classList.add('show'));
  },
  close() {
    document.getElementById('modal-overlay').classList.remove('show');
    document.querySelectorAll('.modal').forEach(m => { m.classList.remove('show'); setTimeout(() => { if (!m.classList.contains('show')) m.style.display = 'none'; }, 320); });
  }
};

/* ─── TAB SWITCHING ─── */
const titles = { dashboard: 'Dashboard', members: 'Members', attendance: 'Attendance', plans: 'Membership Plans', payments: 'Payments & Billing' };
let activeTab = 'dashboard';

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.crm-nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');
  document.getElementById('crm-page-title').textContent = titles[tab];
  renderTab(tab);
}
function renderTab(t) { ({ dashboard: renderDashboard, members: renderMembers, attendance: renderAttendance, plans: renderPlans, payments: renderPayments })[t](); }

/* ═══════════════════════ DASHBOARD ═══════════════════════ */
let _charts = {};
function renderDashboard() {
  const members = DB.get(K.members), pay = DB.get(K.pay), att = DB.get(K.att), plans = DB.get(K.plans);
  const active = members.filter(m => m.status === 'active').length;
  const todayAtt = att.filter(a => a.date === today()).length;
  const thisMonth = today().slice(0, 7);
  const revenue = pay.filter(p => p.status === 'paid' && p.date.startsWith(thisMonth)).reduce((s, p) => s + p.amount, 0);
  const pending = pay.filter(p => p.status === 'pending').length;

  document.getElementById('tab-dashboard').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card kgold"><span class="kpi-ico">👥</span><div class="kpi-label">Total Members</div><div class="kpi-value">${members.length}</div><div class="kpi-sub">${active} active</div></div>
      <div class="kpi-card kgreen"><span class="kpi-ico">✅</span><div class="kpi-label">Today's Attendance</div><div class="kpi-value">${todayAtt}</div><div class="kpi-sub">checked in today</div></div>
      <div class="kpi-card kblue"><span class="kpi-ico">💰</span><div class="kpi-label">Monthly Revenue</div><div class="kpi-value" style="font-size:30px">${fmtM(revenue)}</div><div class="kpi-sub">this month</div></div>
      <div class="kpi-card korange"><span class="kpi-ico">⚠️</span><div class="kpi-label">Pending Payments</div><div class="kpi-value">${pending}</div><div class="kpi-sub">invoices due</div></div>
    </div>
    <div class="charts-grid">
      <div class="chart-card"><div class="chart-title">Member Growth</div><div class="chart-wrap"><canvas id="ch-growth"></canvas></div></div>
      <div class="chart-card"><div class="chart-title">Monthly Revenue (₹)</div><div class="chart-wrap"><canvas id="ch-rev"></canvas></div></div>
      <div class="chart-card"><div class="chart-title">Plan Distribution</div><div class="chart-wrap"><canvas id="ch-plans"></canvas></div></div>
      <div class="chart-card"><div class="chart-title">Attendance (Last 7 Days)</div><div class="chart-wrap"><canvas id="ch-att"></canvas></div></div>
    </div>`;

  Object.values(_charts).forEach(c => { try { c.destroy(); } catch (e) { } });
  _charts = {};

  const months = last6();
  const cOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#555' } }, y: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#555' } } } };

  _charts.growth = new Chart(document.getElementById('ch-growth'), { type: 'line', data: { labels: months.map(m => m.lbl), datasets: [{ data: months.map(m => members.filter(mb => mb.joinDate <= m.key + '-31').length), borderColor: '#c8a951', backgroundColor: 'rgba(200,169,81,.1)', tension: .4, fill: true, pointBackgroundColor: '#c8a951', pointRadius: 4 }] }, options: { ...cOpts } });

  _charts.rev = new Chart(document.getElementById('ch-rev'), { type: 'bar', data: { labels: months.map(m => m.lbl), datasets: [{ data: months.map(m => pay.filter(p => p.status === 'paid' && p.date.startsWith(m.key)).reduce((s, p) => s + p.amount, 0)), backgroundColor: 'rgba(59,143,238,.65)', borderColor: '#3b8fee', borderWidth: 1, borderRadius: 4 }] }, options: { ...cOpts } });

  const planColors = ['#c8a951', '#3b8fee', '#2dba6f'];
  _charts.plans = new Chart(document.getElementById('ch-plans'), { type: 'doughnut', data: { labels: plans.map(p => p.name), datasets: [{ data: plans.map(p => members.filter(m => m.planId === p.id).length), backgroundColor: planColors, borderColor: '#141414', borderWidth: 3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'bottom', labels: { color: '#555', boxWidth: 12, font: { size: 11 } } } } } });

  const days7 = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days7.push({ lbl: d.toLocaleDateString('en-IN', { weekday: 'short' }), key: d.toISOString().split('T')[0] }); }
  _charts.att = new Chart(document.getElementById('ch-att'), { type: 'bar', data: { labels: days7.map(d => d.lbl), datasets: [{ data: days7.map(d => att.filter(a => a.date === d.key).length), backgroundColor: 'rgba(45,186,111,.65)', borderColor: '#2dba6f', borderWidth: 1, borderRadius: 4 }] }, options: { ...cOpts } });
}

/* ═══════════════════════ MEMBERS ═══════════════════════ */
let memberSearch = '', memberFilter = 'all';
function renderMembers() {
  const members = DB.get(K.members), plans = DB.get(K.plans);
  let list = members;
  if (memberSearch) list = list.filter(m => m.name.toLowerCase().includes(memberSearch) || m.email.toLowerCase().includes(memberSearch));
  if (memberFilter !== 'all') list = list.filter(m => memberFilter === 'status-' + m.status || (plans.find(p => p.id === m.planId)?.name.toLowerCase() === memberFilter));

  const rows = list.length ? list.map(m => {
    const plan = plans.find(p => p.id === m.planId);
    return `<tr>
      <td><div class="mem-cell"><div class="mem-ava">${inits(m.name)}</div><div><div class="mem-name">${m.name}</div><div class="mem-email">${m.email}</div></div></div></td>
      <td>${m.phone || '—'}</td>
      <td>${plan ? plan.name : '—'}</td>
      <td>${fmtD(m.joinDate)}</td>
      <td><span class="badge b-${m.status}">${m.status}</span></td>
      <td><div class="acts">
        <button class="btn btn-ghost btn-sm" onclick="editMember('${m.id}')">✏ Edit</button>
        <button class="btn btn-red btn-sm" onclick="deleteMember('${m.id}')">🗑</button>
      </div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="6"><div class="empty"><div class="empty-ico">👤</div><h3>No members found</h3><p>Try adjusting your search filter</p></div></td></tr>`;

  const planOpts = plans.map(p => `<option value="${p.name.toLowerCase()}">${p.name}</option>`).join('');
  document.getElementById('tab-members').innerHTML = `
    <div class="crm-toolbar">
      <div class="toolbar-l">
        <input class="crm-search" id="mem-search" placeholder="🔍 Search by name or email..." value="${memberSearch}" oninput="memberSearch=this.value;renderMembers()">
        <select class="crm-sel" onchange="memberFilter=this.value;renderMembers()">
          <option value="all">All Status</option>
          <option value="status-active">Active</option>
          <option value="status-expired">Expired</option>
          <option value="status-paused">Paused</option>
          ${planOpts}
        </select>
      </div>
      <div class="toolbar-r">
        <button class="btn btn-gold" onclick="openAddMember()">+ Add Member</button>
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="crm-tbl">
        <thead><tr><th>Member</th><th>Phone</th><th>Plan</th><th>Join Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function openAddMember() {
  const plans = DB.get(K.plans);
  document.getElementById('modal-member-title').textContent = 'Add Member';
  document.getElementById('modal-member-body').innerHTML = memberForm(null, plans);
  M.open('modal-member');
}
function editMember(id) {
  const m = DB.find(K.members, id), plans = DB.get(K.plans);
  if (!m) return;
  document.getElementById('modal-member-title').textContent = 'Edit Member';
  document.getElementById('modal-member-body').innerHTML = memberForm(m, plans);
  M.open('modal-member');
}
function memberForm(m, plans) {
  const planOpts = plans.map(p => `<option value="${p.id}" ${m && m.planId === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
  return `<div class="form-grid">
    <div class="fld"><label>Full Name</label><input class="finput" id="mf-name" placeholder="John Doe" value="${m ? m.name : ''}"></div>
    <div class="fld"><label>Phone</label><input class="finput" id="mf-phone" placeholder="9876543210" value="${m ? m.phone : ''}"></div>
    <div class="fld"><label>Email</label><input class="finput" id="mf-email" placeholder="john@email.com" value="${m ? m.email : ''}"></div>
    <div class="fld"><label>Join Date</label><input class="finput" type="date" id="mf-join" value="${m ? m.joinDate : today()}"></div>
    <div class="fld"><label>Plan</label><select class="fsel" id="mf-plan">${planOpts}</select></div>
    <div class="fld"><label>Status</label><select class="fsel" id="mf-status">
      <option value="active" ${m && m.status === 'active' ? 'selected' : ''}>Active</option>
      <option value="expired" ${m && m.status === 'expired' ? 'selected' : ''}>Expired</option>
      <option value="paused" ${m && m.status === 'paused' ? 'selected' : ''}>Paused</option>
    </select></div>
  </div>
  <div class="modal-footer">
    <button class="btn btn-ghost" onclick="CRM.closeModal()">Cancel</button>
    <button class="btn btn-gold" onclick="saveMember('${m ? m.id : ''}')">Save Member</button>
  </div>`;
}
function saveMember(id) {
  const data = { name: $v('mf-name').trim(), phone: $v('mf-phone').trim(), email: $v('mf-email').trim(), joinDate: $v('mf-join'), planId: $v('mf-plan'), status: $v('mf-status') };
  if (!data.name) { toast('Name is required', 'error'); return; }
  if (id) { DB.upd(K.members, id, data); toast('Member updated', 'success'); }
  else { DB.add(K.members, { ...data, id: uid() }); toast('Member added', 'success'); }
  M.close(); renderMembers();
}
function deleteMember(id) {
  if (!confirm('Delete this member? This cannot be undone.')) return;
  DB.del(K.members, id); toast('Member deleted', 'info'); renderMembers();
}

/* ═══════════════════════ ATTENDANCE ═══════════════════════ */
let ciSelected = null;
function renderAttendance() {
  const att = DB.get(K.att), members = DB.get(K.members);
  const todayRec = att.filter(a => a.date === today());
  const todayRows = todayRec.length ? todayRec.map(a => {
    const m = members.find(x => x.id === a.memberId);
    return `<tr><td><div class="mem-cell"><div class="mem-ava">${m ? inits(m.name) : '?'}</div><div class="mem-name">${m ? m.name : 'Unknown'}</div></div></td><td>${a.checkIn}</td><td>${a.checkOut || '—'}</td><td><div class="acts">
      ${!a.checkOut ? `<button class="btn btn-green btn-sm" onclick="checkOut('${a.id}')">Check Out</button>` : '<span class="badge b-paid">Done</span>'}
      <button class="btn btn-red btn-sm" onclick="delAtt('${a.id}')">🗑</button>
    </div></td></tr>`;
  }).join('') : `<tr><td colspan="4"><div class="empty"><div class="empty-ico">📋</div><h3>No attendance today</h3><p>Use the check-in box above</p></div></td></tr>`;

  const histRows = att.slice(-30).reverse().map(a => {
    const m = members.find(x => x.id === a.memberId);
    return `<tr><td>${m ? m.name : 'Unknown'}</td><td>${fmtD(a.date)}</td><td>${a.checkIn}</td><td>${a.checkOut || '—'}</td></tr>`;
  }).join('');

  document.getElementById('tab-attendance').innerHTML = `
    <div class="checkin-box">
      <h3>⚡ Quick Check-In</h3>
      <div class="checkin-form">
        <div class="ci-wrap">
          <input class="ci-input" id="ci-inp" placeholder="Type member name to search..." autocomplete="off" oninput="onCiType(this.value)">
          <div class="suggestions" id="ci-sug"></div>
        </div>
        <button class="btn btn-gold" onclick="doCheckIn()">✅ Mark Attended</button>
      </div>
      <div id="ci-selected" style="margin-top:10px;font-size:13px;color:var(--accent)"></div>
    </div>
    <div class="today-row">
      <div class="today-card"><div class="today-num">${todayRec.length}</div><div class="today-lbl">Checked In Today</div></div>
      <div class="today-card"><div class="today-num">${todayRec.filter(a => a.checkOut).length}</div><div class="today-lbl">Checked Out</div></div>
      <div class="today-card"><div class="today-num">${todayRec.filter(a => !a.checkOut).length}</div><div class="today-lbl">Still Inside</div></div>
    </div>
    <div class="sec-hd"><span class="sec-lbl">Today's Log — ${fmtD(today())}</span></div>
    <div class="tbl-wrap" style="margin-bottom:24px">
      <table class="crm-tbl"><thead><tr><th>Member</th><th>Check In</th><th>Check Out</th><th>Actions</th></tr></thead><tbody>${todayRows}</tbody></table>
    </div>
    <div class="sec-hd"><span class="sec-lbl">Recent History (Last 30)</span></div>
    <div class="tbl-wrap">
      <table class="crm-tbl"><thead><tr><th>Member</th><th>Date</th><th>Check In</th><th>Check Out</th></tr></thead><tbody>${histRows}</tbody></table>
    </div>`;
  ciSelected = null;
}
function onCiType(v) {
  const sug = document.getElementById('ci-sug'); ciSelected = null;
  document.getElementById('ci-selected').textContent = '';
  if (!v.trim()) { sug.classList.remove('show'); return; }
  const matches = DB.get(K.members).filter(m => m.status === 'active' && m.name.toLowerCase().includes(v.toLowerCase())).slice(0, 5);
  if (!matches.length) { sug.classList.remove('show'); return; }
  sug.innerHTML = matches.map(m => `<div class="sug-item" onclick="selectCI('${m.id}','${m.name}')">${m.name} <span style="color:var(--muted);font-size:11px">${m.phone || ''}</span></div>`).join('');
  sug.classList.add('show');
}
function selectCI(id, name) {
  ciSelected = id;
  document.getElementById('ci-inp').value = name;
  document.getElementById('ci-sug').classList.remove('show');
  document.getElementById('ci-selected').textContent = `✓ Selected: ${name}`;
}
function doCheckIn() {
  if (!ciSelected) { toast('Please select a member', 'error'); return; }
  const already = DB.get(K.att).find(a => a.memberId === ciSelected && a.date === today());
  if (already) { toast('Member already checked in today', 'info'); return; }
  DB.add(K.att, { id: uid(), memberId: ciSelected, date: today(), checkIn: nowT(), checkOut: null });
  toast('Attendance marked ✅', 'success');
  renderAttendance();
}
function checkOut(id) {
  DB.upd(K.att, id, { checkOut: nowT() }); toast('Check-out recorded', 'success'); renderAttendance();
}
function delAtt(id) {
  if (!confirm('Remove this attendance record?')) return;
  DB.del(K.att, id); renderAttendance();
}

/* ═══════════════════════ PLANS ═══════════════════════ */
function renderPlans() {
  const plans = DB.get(K.plans), members = DB.get(K.members);
  const cards = plans.map(p => {
    const cnt = members.filter(m => m.planId === p.id).length;
    const feats = p.features.map(f => `<li>${f}</li>`).join('');
    return `<div class="plan-card">
      <div class="plan-nm">${p.name}</div>
      <div class="plan-pr">${fmtM(p.price)}</div>
      <div class="plan-dur">${p.duration}</div>
      <ul class="plan-feats">${feats}</ul>
      <div class="plan-cnt">${cnt} member${cnt !== 1 ? 's' : ''}</div>
      <div class="plan-acts">
        <button class="btn btn-ghost btn-sm" onclick="editPlan('${p.id}')">✏ Edit</button>
        <button class="btn btn-red btn-sm" onclick="deletePlan('${p.id}',${cnt})">🗑</button>
      </div>
    </div>`;
  }).join('');

  document.getElementById('tab-plans').innerHTML = `
    <div class="crm-toolbar">
      <span class="sec-lbl">Manage Membership Plans</span>
      <button class="btn btn-gold" onclick="openAddPlan()">+ Add Plan</button>
    </div>
    <div class="plans-grid">${cards || '<div class="empty"><div class="empty-ico">📋</div><h3>No plans yet</h3></div>'}</div>`;
}
function openAddPlan() {
  document.getElementById('modal-plan-title').textContent = 'Add Plan';
  document.getElementById('modal-plan-body').innerHTML = planForm(null);
  M.open('modal-plan');
}
function editPlan(id) {
  const p = DB.find(K.plans, id);
  document.getElementById('modal-plan-title').textContent = 'Edit Plan';
  document.getElementById('modal-plan-body').innerHTML = planForm(p);
  M.open('modal-plan');
}
function planForm(p) {
  return `<div class="form-grid">
    <div class="fld"><label>Plan Name</label><input class="finput" id="pf-name" placeholder="e.g. Pro" value="${p ? p.name : ''}"></div>
    <div class="fld"><label>Price (₹)</label><input class="finput" type="number" id="pf-price" placeholder="3000" value="${p ? p.price : ''}"></div>
    <div class="fld full"><label>Duration</label><select class="fsel" id="pf-dur">
      <option ${p && p.duration === 'Monthly' ? 'selected' : ''}>Monthly</option>
      <option ${p && p.duration === 'Quarterly' ? 'selected' : ''}>Quarterly</option>
      <option ${p && p.duration === 'Yearly' ? 'selected' : ''}>Yearly</option>
    </select></div>
    <div class="fld full"><label>Features</label><textarea class="ftxt" id="pf-feats" rows="4" placeholder="One feature per line">${p ? p.features.join('\n') : ''}</textarea><div class="fhint">Enter one feature per line</div></div>
  </div>
  <div class="modal-footer">
    <button class="btn btn-ghost" onclick="CRM.closeModal()">Cancel</button>
    <button class="btn btn-gold" onclick="savePlan('${p ? p.id : ''}')">Save Plan</button>
  </div>`;
}
function savePlan(id) {
  const data = { name: $v('pf-name').trim(), price: Number($v('pf-price')), duration: $v('pf-dur'), features: $v('pf-feats').split('\n').map(s => s.trim()).filter(Boolean) };
  if (!data.name || !data.price) { toast('Name and Price required', 'error'); return; }
  if (id) { DB.upd(K.plans, id, data); toast('Plan updated', 'success'); }
  else { DB.add(K.plans, { ...data, id: uid() }); toast('Plan added', 'success'); }
  M.close(); renderPlans();
}
function deletePlan(id, cnt) {
  if (cnt > 0) { toast(`Cannot delete — ${cnt} member(s) on this plan`, 'error'); return; }
  if (!confirm('Delete this plan?')) return;
  DB.del(K.plans, id); toast('Plan deleted', 'info'); renderPlans();
}

/* ═══════════════════════ PAYMENTS ═══════════════════════ */
let payFilter = 'all', paySearch = '';
function renderPayments() {
  const pay = DB.get(K.pay), members = DB.get(K.members), plans = DB.get(K.plans);
  let list = pay.slice().reverse();
  if (payFilter !== 'all') list = list.filter(p => p.status === payFilter);
  if (paySearch) list = list.filter(p => { const m = members.find(x => x.id === p.memberId); return m && m.name.toLowerCase().includes(paySearch.toLowerCase()); });

  const rows = list.length ? list.map(p => {
    const m = members.find(x => x.id === p.memberId), pl = plans.find(x => x.id === p.planId);
    return `<tr>
      <td style="font-family:'Bebas Neue',sans-serif;font-size:14px;color:var(--accent)">${p.invoiceNo}</td>
      <td>${m ? m.name : '—'}</td>
      <td>${pl ? pl.name : '—'}</td>
      <td>${fmtM(p.amount)}</td>
      <td>${fmtD(p.date)}</td>
      <td>${fmtD(p.dueDate)}</td>
      <td><span class="badge b-${p.status}">${p.status}</span></td>
      <td><div class="acts">
        <button class="btn btn-ghost btn-sm" onclick="viewInvoice('${p.id}')">🧾 View</button>
        ${p.status !== 'paid' ? `<button class="btn btn-green btn-sm" onclick="markPaid('${p.id}')">✓ Paid</button>` : ''}
      </div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="8"><div class="empty"><div class="empty-ico">💳</div><h3>No invoices found</h3></div></td></tr>`;

  document.getElementById('tab-payments').innerHTML = `
    <div class="crm-toolbar">
      <div class="toolbar-l">
        <input class="crm-search" id="pay-search" placeholder="🔍 Search member..." value="${paySearch}" oninput="paySearch=this.value;renderPayments()">
        <select class="crm-sel" onchange="payFilter=this.value;renderPayments()">
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>
      <div class="toolbar-r">
        <button class="btn btn-gold" onclick="openNewInvoice()">+ New Invoice</button>
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="crm-tbl">
        <thead><tr><th>Invoice #</th><th>Member</th><th>Plan</th><th>Amount</th><th>Invoice Date</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function openNewInvoice() {
  const members = DB.get(K.members).filter(m => m.status === 'active'), plans = DB.get(K.plans);
  const memOpts = members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  const planOpts = plans.map(p => `<option value="${p.id}">${p.name} — ${fmtM(p.price)}</option>`).join('');
  document.getElementById('modal-payment-body').innerHTML = `
    <div class="form-grid">
      <div class="fld full"><label>Member</label><select class="fsel" id="nv-mem">${memOpts}</select></div>
      <div class="fld full"><label>Plan</label><select class="fsel" id="nv-plan">${planOpts}</select></div>
      <div class="fld"><label>Invoice Date</label><input class="finput" type="date" id="nv-date" value="${today()}"></div>
      <div class="fld"><label>Due Date</label><input class="finput" type="date" id="nv-due" value="${today().slice(0, 8)}28"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="CRM.closeModal()">Cancel</button>
      <button class="btn btn-gold" onclick="createInvoice()">Create Invoice</button>
    </div>`;
  M.open('modal-payment');
}
function createInvoice() {
  const memId = $v('nv-mem'), planId = $v('nv-plan'), date = $v('nv-date'), dueDate = $v('nv-due');
  const plan = DB.find(K.plans, planId);
  if (!plan) { toast('Invalid plan', 'error'); return; }
  const existing = DB.get(K.pay);
  const invNo = `INV-${String(existing.length + 1).padStart(3, '0')}`;
  DB.add(K.pay, { id: uid(), invoiceNo: invNo, memberId: memId, planId, amount: plan.price, date, dueDate, status: 'pending', paidDate: null });
  toast('Invoice created', 'success'); M.close(); renderPayments();
}
function markPaid(id) {
  DB.upd(K.pay, id, { status: 'paid', paidDate: today() });
  toast('Marked as paid ✓', 'success'); renderPayments();
}
function viewInvoice(id) {
  const p = DB.find(K.pay, id), m = DB.find(K.members, p.memberId), pl = DB.find(K.plans, p.planId);
  if (!p || !m) return;
  const statusColor = { paid: 'rgba(45,186,111,.15)', pending: 'rgba(245,158,11,.15)', overdue: 'rgba(229,57,53,.15)' };
  const statusTextColor = { paid: '#2dba6f', pending: '#f59e0b', overdue: '#e53935' };
  const waMsg = encodeURIComponent(`🏋️ *APEX FITNESS GYM*\n\n*Invoice: ${p.invoiceNo}*\nMember: ${m.name}\nPlan: ${pl ? pl.name : '—'} — ${fmtM(p.amount)}\nDate: ${fmtD(p.date)}\nDue: ${fmtD(p.dueDate)}\nStatus: ${p.status.toUpperCase()}\n\nPlease make payment to keep your membership active.\n\nThank you! 💪`);
  const waLink = `https://wa.me/91${m.phone.replace(/\D/g, '')}?text=${waMsg}`;

  document.getElementById('modal-invoice-body').innerHTML = `
    <div class="inv-card">
      <div class="inv-head">
        <div><div class="inv-brand">APEX <span>GYM</span></div><div class="inv-no">${p.invoiceNo}</div></div>
        <span class="inv-status" style="background:${statusColor[p.status]};color:${statusTextColor[p.status]}">${p.status.toUpperCase()}</span>
      </div>
      <div class="inv-divider"></div>
      <div class="inv-row"><span class="lbl">Member Name</span><span>${m.name}</span></div>
      <div class="inv-row"><span class="lbl">Phone</span><span>${m.phone || '—'}</span></div>
      <div class="inv-row"><span class="lbl">Membership Plan</span><span>${pl ? pl.name : '—'}</span></div>
      <div class="inv-row"><span class="lbl">Invoice Date</span><span>${fmtD(p.date)}</span></div>
      <div class="inv-row"><span class="lbl">Due Date</span><span>${fmtD(p.dueDate)}</span></div>
      ${p.paidDate ? `<div class="inv-row"><span class="lbl">Paid On</span><span>${fmtD(p.paidDate)}</span></div>` : ''}
      <div class="inv-total"><span class="lbl">Total Amount</span><span class="val">${fmtM(p.amount)}</span></div>
    </div>
    <div class="inv-acts">
      <a class="btn btn-wa" href="${waLink}" target="_blank" rel="noopener">📱 Send via WhatsApp</a>
      ${p.status !== 'paid' ? `<button class="btn btn-green" onclick="markPaid('${p.id}');CRM.closeModal()">✓ Mark as Paid</button>` : ''}
      <button class="btn btn-ghost" onclick="window.print()">🖨 Print</button>
      <button class="btn btn-ghost" onclick="CRM.closeModal()">Close</button>
    </div>`;
  M.open('modal-invoice');
}

/* ─── HELPERS ─── */
function $v(id) { return document.getElementById(id)?.value || ''; }

/* ═══════════════════════ PUBLIC CRM OBJECT ═══════════════════════ */
window.CRM = { closeModal: () => M.close() };

/* ═══════════════════════ INIT ═══════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Auth Guard
  if (localStorage.getItem('adminLoggedIn') !== 'true') {
    window.location.href = 'admin-login.html';
    return;
  }

  seed();

  // Date in topbar
  document.getElementById('crm-page-date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // Tab nav
  document.querySelectorAll('.crm-nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Sidebar toggle (mobile)
  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('crm-sidebar').classList.toggle('open');
  });

  // Close sidebar on content click (mobile)
  document.querySelector('.crm-main').addEventListener('click', () => {
    document.getElementById('crm-sidebar').classList.remove('open');
  });

  // Expose functions globally (needed for inline onclick)
  Object.assign(window, {
    editMember, deleteMember, saveMember, openAddMember,
    editPlan, deletePlan, savePlan, openAddPlan, openNewInvoice,
    createInvoice, markPaid, viewInvoice,
    onCiType, selectCI, doCheckIn, checkOut, delAtt,
    switchTab,
    logoutAdmin: () => {
      localStorage.removeItem('adminLoggedIn');
      window.location.href = 'index.html';
    }
  });

  // Initial render
  switchTab('dashboard');
});

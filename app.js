// ============================================================
//  EduCore — School Management ERP & CRM
// ============================================================

// ── Router ──────────────────────────────────────────────────
const routes = {};
function register(page, fn) { routes[page] = fn; }

function navigate(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  document.getElementById('breadcrumb').textContent =
    page.charAt(0).toUpperCase() + page.slice(1).replace(/([A-Z])/g, ' $1');
  const content = document.getElementById('content');
  content.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'page-fade';
  div.innerHTML = routes[page] ? routes[page]() : `<div class="empty-state"><i class="fas fa-tools"></i><p>Page coming soon</p></div>`;
  content.appendChild(div);
  initPageLogic(page);
}

document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', e => { e.preventDefault(); navigate(el.dataset.page); });
});

// Sidebar toggle
document.getElementById('sidebarToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});
document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});

// ── Shared helpers ──────────────────────────────────────────
function chip(label, type) { return `<span class="chip chip-${type}">${label}</span>`; }
function avatar(initials, color) {
  return `<div class="avatar-initials" style="background:${color};width:32px;height:32px;font-size:12px">${initials}</div>`;
}
function actionBtns() {
  return `<div style="display:flex;gap:6px">
    <button class="btn btn-outline btn-sm btn-icon"><i class="fas fa-eye"></i></button>
    <button class="btn btn-outline btn-sm btn-icon"><i class="fas fa-edit"></i></button>
    <button class="btn btn-outline btn-sm btn-icon" style="color:var(--danger);border-color:var(--danger)"><i class="fas fa-trash"></i></button>
  </div>`;
}

function modalHTML(id, title, body) {
  return `<div class="modal-overlay" id="${id}">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${title}</div>
        <button class="modal-close" onclick="closeModal('${id}')">&times;</button>
      </div>
      ${body}
    </div>
  </div>`;
}
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// chart bars helper
function barChart(data, max) {
  return data.map(d => `
    <div class="chart-bar-group">
      <div class="chart-bar" style="height:${Math.round((d.v/max)*160)}px" title="${d.v}"></div>
      <div class="chart-xlbl">${d.l}</div>
    </div>`).join('');
}
function barChart2(data, max) {
  return data.map(d => `
    <div class="chart-bar-group">
      <div style="display:flex;gap:3px;align-items:flex-end">
        <div class="chart-bar" style="height:${Math.round((d.v1/max)*160)}px;flex:1" title="${d.v1}"></div>
        <div class="chart-bar secondary" style="height:${Math.round((d.v2/max)*160)}px;flex:1" title="${d.v2}"></div>
      </div>
      <div class="chart-xlbl">${d.l}</div>
    </div>`).join('');
}

// ── DASHBOARD ───────────────────────────────────────────────
register('dashboard', () => `
<div class="page-header">
  <div>
    <div class="page-title">Welcome back, Admin 👋</div>
    <div class="page-subtitle">Here's what's happening at your school today — ${new Date().toDateString()}</div>
  </div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-download"></i> Export Report</button>
    <button class="btn btn-primary"><i class="fas fa-plus"></i> Quick Add</button>
  </div>
</div>

<div class="stats-grid">
  ${[
    {icon:'fa-user-graduate',color:'#4f46e5',bg:'#eef2ff',label:'Total Students',val:'1,284',trend:'+32',up:true},
    {icon:'fa-chalkboard-teacher',color:'#06b6d4',bg:'#ecfeff',label:'Teachers',val:'87',trend:'+3',up:true},
    {icon:'fa-dollar-sign',color:'#10b981',bg:'#d1fae5',label:'Fee Collected',val:'₹4.2L',trend:'+12%',up:true},
    {icon:'fa-user-plus',color:'#f59e0b',bg:'#fef3c7',label:'New Admissions',val:'28',trend:'-5',up:false},
    {icon:'fa-clipboard-check',color:'#8b5cf6',bg:'#ede9fe',label:"Today's Attendance",val:'94.2%',trend:'+1.2%',up:true},
    {icon:'fa-exclamation-circle',color:'#ef4444',bg:'#fee2e2',label:'Fee Defaulters',val:'42',trend:'-8',up:true},
    {icon:'fa-book-open',color:'#ec4899',bg:'#fce7f3',label:'Library Books Out',val:'312',trend:'+24',up:false},
    {icon:'fa-bus',color:'#0ea5e9',bg:'#e0f2fe',label:'Transport Routes',val:'14',trend:'0',up:true},
  ].map(s => `
  <div class="stat-card">
    <div class="stat-top">
      <div class="stat-icon" style="background:${s.bg};color:${s.color}"><i class="fas ${s.icon}"></i></div>
      <div class="stat-trend ${s.up?'trend-up':'trend-down'}">
        <i class="fas fa-arrow-${s.up?'up':'down'}"></i>${s.trend}
      </div>
    </div>
    <div class="stat-value count-animate">${s.val}</div>
    <div class="stat-label">${s.label}</div>
  </div>`).join('')}
</div>

<div class="grid-cols-3-1 mb-24">
  <div class="card">
    <div class="card-header">
      <div>
        <div class="card-title">Monthly Fee Collection</div>
        <div class="card-subtitle">Collected vs Pending — 2024-25</div>
      </div>
      <div class="legend">
        <div class="legend-item"><div class="legend-dot" style="background:var(--primary)"></div>Collected</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--accent)"></div>Pending</div>
      </div>
    </div>
    <div class="chart-area" id="feeChart"></div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Student Distribution</div></div>
    <div style="display:flex;justify-content:center;margin-bottom:16px">
      <div class="donut-chart">
        <div class="donut-hole"><div class="donut-value">1,284</div><div class="donut-lbl">Students</div></div>
      </div>
    </div>
    <div class="legend" style="flex-direction:column;gap:8px">
      ${[
        {c:'var(--primary)',l:'Primary (1-5)',n:'432'},
        {c:'var(--success)',l:'Middle (6-8)',n:'387'},
        {c:'var(--warning)',l:'High (9-10)',n:'284'},
        {c:'var(--danger)',l:'Senior (11-12)',n:'181'},
      ].map(x=>`<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px">
        <div class="legend-item"><div class="legend-dot" style="background:${x.c}"></div>${x.l}</div>
        <strong>${x.n}</strong>
      </div>`).join('')}
    </div>
  </div>
</div>

<div class="grid-2 mb-24">
  <div class="card">
    <div class="card-header">
      <div class="card-title">Recent Admissions</div>
      <button class="btn btn-outline btn-sm" onclick="navigate('admissions')">View All</button>
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Student</th><th>Class</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>
          ${[
            {n:'Aryan Sharma',cl:'Grade 8-A',d:'01 Jun 2025',s:'confirmed'},
            {n:'Priya Patel',cl:'Grade 5-B',d:'31 May 2025',s:'pending'},
            {n:'Rohan Mehta',cl:'Grade 11-Sci',d:'30 May 2025',s:'confirmed'},
            {n:'Sneha Roy',cl:'Grade 3-A',d:'29 May 2025',s:'confirmed'},
            {n:'Karan Singh',cl:'Grade 9-A',d:'28 May 2025',s:'pending'},
          ].map(r=>`<tr>
            <td><div style="display:flex;align-items:center;gap:8px">${avatar(r.n[0],'#4f46e5')}<strong>${r.n}</strong></div></td>
            <td>${r.cl}</td><td>${r.d}</td>
            <td>${chip(r.s,r.s==='confirmed'?'success':'warning')}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Today's Schedule</div></div>
    <div class="timeline">
      ${[
        {t:'Morning Assembly',m:'7:45 AM · All Classes',c:'primary'},
        {t:'Staff Meeting',m:'9:00 AM · Staff Room',c:'accent'},
        {t:'Annual Sports Day Planning',m:'11:00 AM · Principal Office',c:'warning'},
        {t:'Parent-Teacher Meeting',m:'2:00 PM · Grade 10',c:'purple'},
        {t:'Board Exam Results',m:'4:00 PM · Online',c:'success'},
      ].map((e,i,arr)=>`
      <div class="tl-item">
        <div class="tl-line">
          <div class="tl-dot" style="background:var(--${e.c})"></div>
          ${i<arr.length-1?'<div class="tl-connector"></div>':''}
        </div>
        <div class="tl-body">
          <div class="tl-title">${e.t}</div>
          <div class="tl-meta">${e.m}</div>
        </div>
      </div>`).join('')}
    </div>
  </div>
</div>

<div class="grid-cols-3-1">
  <div class="card">
    <div class="card-header"><div class="card-title">Attendance Overview — This Week</div></div>
    <div class="chart-area" id="attChart"></div>
    <div class="legend mt-16">
      <div class="legend-item"><div class="legend-dot" style="background:var(--primary)"></div>Present</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--accent)"></div>Absent</div>
    </div>
  </div>
  <div>
    <div class="card mb-16">
      <div class="card-header"><div class="card-title">Pending Tasks</div></div>
      ${[
        {t:'Approve 5 leave requests',p:'high'},
        {t:'Generate fee receipts',p:'medium'},
        {t:'Update timetable for Term 2',p:'high'},
        {t:'Library audit pending',p:'low'},
      ].map(task=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-light)">
        <div style="font-size:13px;color:var(--text-secondary)">${task.t}</div>
        ${chip(task.p,task.p==='high'?'danger':task.p==='medium'?'warning':'accent')}
      </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Quick Actions</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${[
          {icon:'fa-user-plus',label:'Add Student',page:'students'},
          {icon:'fa-file-invoice-dollar',label:'Collect Fee',page:'fees'},
          {icon:'fa-clipboard-check',label:'Take Attendance',page:'attendance'},
          {icon:'fa-file-alt',label:'Add Exam',page:'exams'},
        ].map(q=>`<button class="btn btn-outline" style="flex-direction:column;gap:6px;padding:14px;height:auto" onclick="navigate('${q.page}')">
          <i class="fas ${q.icon}" style="font-size:20px;color:var(--primary)"></i>
          <span style="font-size:12px">${q.label}</span>
        </button>`).join('')}
      </div>
    </div>
  </div>
</div>
`);

// ── STUDENTS ─────────────────────────────────────────────────
register('students', () => `
<div class="page-header">
  <div><div class="page-title">Students</div><div class="page-subtitle">Manage all student records, profiles, and documents</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-upload"></i> Import</button>
    <button class="btn btn-outline"><i class="fas fa-download"></i> Export</button>
    <button class="btn btn-primary" onclick="openModal('addStudentModal')"><i class="fas fa-plus"></i> Add Student</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Students',v:'1,284',icon:'fa-user-graduate',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Active',v:'1,241',icon:'fa-check-circle',c:'#10b981',bg:'#d1fae5'},
    {l:'New This Month',v:'28',icon:'fa-user-plus',c:'#f59e0b',bg:'#fef3c7'},
    {l:'TC Issued',v:'15',icon:'fa-user-minus',c:'#ef4444',bg:'#fee2e2'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card">
  <div class="filter-bar">
    <input class="form-control" placeholder="🔍 Search by name, ID, class..." />
    <select class="form-control"><option>All Classes</option><option>Grade 1</option><option>Grade 5</option><option>Grade 8</option><option>Grade 10</option><option>Grade 12</option></select>
    <select class="form-control"><option>All Sections</option><option>Section A</option><option>Section B</option><option>Section C</option></select>
    <select class="form-control"><option>All Status</option><option>Active</option><option>Inactive</option><option>TC Issued</option></select>
    <select class="form-control"><option>All Gender</option><option>Male</option><option>Female</option></select>
    <button class="btn btn-outline btn-sm"><i class="fas fa-filter"></i> More Filters</button>
  </div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th><input type="checkbox"/></th><th>Student</th><th>Roll No</th><th>Class</th><th>DOB</th><th>Parent</th><th>Phone</th><th>Fee Status</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${[
          {n:'Aryan Sharma',id:'STU001',cl:'8-A',dob:'12 Mar 2010',p:'Raj Sharma',ph:'9876543210',fs:'paid',s:'active'},
          {n:'Priya Patel',id:'STU002',cl:'5-B',dob:'25 Jun 2013',p:'Meena Patel',ph:'9876543211',fs:'partial',s:'active'},
          {n:'Rohan Mehta',id:'STU003',cl:'11-Sci',dob:'08 Jan 2007',p:'Amit Mehta',ph:'9876543212',fs:'paid',s:'active'},
          {n:'Sneha Roy',id:'STU004',cl:'3-A',dob:'14 Sep 2015',p:'Suman Roy',ph:'9876543213',fs:'pending',s:'active'},
          {n:'Karan Singh',id:'STU005',cl:'9-A',dob:'20 Nov 2008',p:'Gurpreet Singh',ph:'9876543214',fs:'paid',s:'active'},
          {n:'Ananya Das',id:'STU006',cl:'6-B',dob:'03 Feb 2012',p:'Tapas Das',ph:'9876543215',fs:'partial',s:'active'},
          {n:'Vikas Kumar',id:'STU007',cl:'12-Com',dob:'17 Apr 2006',p:'Suresh Kumar',ph:'9876543216',fs:'paid',s:'active'},
          {n:'Pooja Nair',id:'STU008',cl:'10-A',dob:'29 Jul 2009',p:'Rajan Nair',ph:'9876543217',fs:'pending',s:'inactive'},
        ].map(r=>`<tr>
          <td><input type="checkbox"/></td>
          <td><div style="display:flex;align-items:center;gap:8px">
            ${avatar(r.n[0],['#4f46e5','#06b6d4','#10b981','#f59e0b','#8b5cf6','#ec4899'][Math.floor(Math.random()*6)])}
            <div><strong>${r.n}</strong><div style="font-size:11px;color:var(--text-muted)">${r.id}</div></div>
          </div></td>
          <td>${r.id.replace('STU','')}</td><td>${r.cl}</td><td>${r.dob}</td>
          <td>${r.p}</td><td>${r.ph}</td>
          <td>${chip(r.fs,r.fs==='paid'?'success':r.fs==='partial'?'warning':'danger')}</td>
          <td>${chip(r.s,r.s==='active'?'success':'danger')}</td>
          <td>${actionBtns()}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:13px;color:var(--text-muted)">
    <span>Showing 1–8 of 1,284 students</span>
    <div style="display:flex;gap:4px">
      <button class="btn btn-outline btn-sm">‹ Prev</button>
      <button class="btn btn-primary btn-sm">1</button>
      <button class="btn btn-outline btn-sm">2</button>
      <button class="btn btn-outline btn-sm">3</button>
      <button class="btn btn-outline btn-sm">Next ›</button>
    </div>
  </div>
</div>

${modalHTML('addStudentModal','Add New Student',`
  <div class="form-row"><div class="form-group"><label class="form-label">First Name</label><input class="form-control" placeholder="First name"/></div>
  <div class="form-group"><label class="form-label">Last Name</label><input class="form-control" placeholder="Last name"/></div></div>
  <div class="form-row"><div class="form-group"><label class="form-label">Date of Birth</label><input class="form-control" type="date"/></div>
  <div class="form-group"><label class="form-label">Gender</label><select class="form-control"><option>Male</option><option>Female</option><option>Other</option></select></div></div>
  <div class="form-row"><div class="form-group"><label class="form-label">Class</label><select class="form-control"><option>Grade 1</option><option>Grade 5</option><option>Grade 8</option><option>Grade 10</option><option>Grade 12</option></select></div>
  <div class="form-group"><label class="form-label">Section</label><select class="form-control"><option>A</option><option>B</option><option>C</option></select></div></div>
  <div class="form-row"><div class="form-group"><label class="form-label">Parent Name</label><input class="form-control" placeholder="Father/Mother name"/></div>
  <div class="form-group"><label class="form-label">Contact Number</label><input class="form-control" placeholder="Mobile number"/></div></div>
  <div class="form-group"><label class="form-label">Address</label><textarea class="form-control" rows="2" placeholder="Home address"></textarea></div>
  <div class="form-row"><div class="form-group"><label class="form-label">Admission Date</label><input class="form-control" type="date"/></div>
  <div class="form-group"><label class="form-label">Blood Group</label><select class="form-control"><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option></select></div></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('addStudentModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-save"></i> Save Student</button>
  </div>
`)}
`);

// ── TEACHERS ─────────────────────────────────────────────────
register('teachers', () => `
<div class="page-header">
  <div><div class="page-title">Teachers & Staff</div><div class="page-subtitle">Manage faculty profiles, assignments, and performance</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-download"></i> Export</button>
    <button class="btn btn-primary" onclick="openModal('addTeacherModal')"><i class="fas fa-plus"></i> Add Teacher</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Staff',v:'87',icon:'fa-users',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Teaching Staff',v:'64',icon:'fa-chalkboard-teacher',c:'#10b981',bg:'#d1fae5'},
    {l:'Non-Teaching',v:'23',icon:'fa-id-badge',c:'#f59e0b',bg:'#fef3c7'},
    {l:'On Leave Today',v:'4',icon:'fa-user-clock',c:'#ef4444',bg:'#fee2e2'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card">
  <div class="filter-bar">
    <input class="form-control" placeholder="🔍 Search teacher..."/>
    <select class="form-control"><option>All Departments</option><option>Mathematics</option><option>Science</option><option>English</option><option>Social Studies</option><option>Arts</option></select>
    <select class="form-control"><option>All Status</option><option>Active</option><option>On Leave</option></select>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px">
    ${[
      {n:'Dr. Ramesh Gupta',sub:'Mathematics',exp:'12 yrs',cls:'8,9,10',r:4.8,c:'#4f46e5'},
      {n:'Mrs. Sunita Joshi',sub:'Science',exp:'8 yrs',cls:'6,7,8',r:4.6,c:'#10b981'},
      {n:'Mr. Anil Verma',sub:'English',exp:'15 yrs',cls:'9,10,11',r:4.9,c:'#06b6d4'},
      {n:'Ms. Kavitha R.',sub:'Social Studies',exp:'6 yrs',cls:'5,6,7',r:4.5,c:'#8b5cf6'},
      {n:'Mr. Deepak Tiwari',sub:'Physics',exp:'10 yrs',cls:'11,12',r:4.7,c:'#f59e0b'},
      {n:'Mrs. Anita Shah',sub:'Chemistry',exp:'9 yrs',cls:'11,12',r:4.6,c:'#ec4899'},
    ].map(t=>`<div class="card" style="padding:20px;cursor:pointer" onmouseenter="this.style.boxShadow='var(--shadow-md)'" onmouseleave="this.style.boxShadow='var(--shadow)'">
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
        <div class="avatar-initials" style="background:${t.c};width:48px;height:48px;font-size:16px;border-radius:12px">${t.n.split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
        <div><strong>${t.n}</strong><div style="font-size:12px;color:var(--text-muted)">${t.sub}</div></div>
      </div>
      <ul class="info-list" style="font-size:12.5px">
        <li><span class="key">Experience</span><span class="val">${t.exp}</span></li>
        <li><span class="key">Classes</span><span class="val">Grade ${t.cls}</span></li>
        <li><span class="key">Rating</span><span class="val" style="color:var(--warning)">★ ${t.r}/5</span></li>
      </ul>
      <div style="display:flex;gap:6px;margin-top:12px">
        <button class="btn btn-outline btn-sm" style="flex:1"><i class="fas fa-eye"></i> View</button>
        <button class="btn btn-primary btn-sm" style="flex:1"><i class="fas fa-envelope"></i> Message</button>
      </div>
    </div>`).join('')}
  </div>
</div>

${modalHTML('addTeacherModal','Add New Teacher',`
  <div class="form-row">
    <div class="form-group"><label class="form-label">Full Name</label><input class="form-control" placeholder="Full name"/></div>
    <div class="form-group"><label class="form-label">Employee ID</label><input class="form-control" placeholder="EMP001"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Department</label><select class="form-control"><option>Mathematics</option><option>Science</option><option>English</option><option>Social Studies</option></select></div>
    <div class="form-group"><label class="form-label">Designation</label><select class="form-control"><option>Teacher</option><option>Senior Teacher</option><option>HOD</option><option>Vice Principal</option></select></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Email</label><input class="form-control" type="email" placeholder="teacher@school.com"/></div>
    <div class="form-group"><label class="form-label">Phone</label><input class="form-control" placeholder="Mobile number"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Joining Date</label><input class="form-control" type="date"/></div>
    <div class="form-group"><label class="form-label">Salary</label><input class="form-control" placeholder="Monthly salary"/></div>
  </div>
  <div class="form-group"><label class="form-label">Qualification</label><input class="form-control" placeholder="B.Ed, M.Sc, etc."/></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('addTeacherModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-save"></i> Save Teacher</button>
  </div>
`)}
`);

// ── FEES ─────────────────────────────────────────────────────
register('fees', () => `
<div class="page-header">
  <div><div class="page-title">Fee Management</div><div class="page-subtitle">Track collections, dues, and generate receipts</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-file-export"></i> Export</button>
    <button class="btn btn-outline"><i class="fas fa-print"></i> Print Report</button>
    <button class="btn btn-primary" onclick="openModal('collectFeeModal')"><i class="fas fa-plus"></i> Collect Fee</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Receivable',v:'₹18.4L',icon:'fa-coins',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Collected',v:'₹12.8L',icon:'fa-check-circle',c:'#10b981',bg:'#d1fae5'},
    {l:'Pending',v:'₹5.6L',icon:'fa-hourglass-half',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Defaulters',v:'42',icon:'fa-exclamation-triangle',c:'#ef4444',bg:'#fee2e2'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="grid-cols-2-1 mb-24">
  <div class="card">
    <div class="card-header"><div class="card-title">Collection Overview</div></div>
    <div class="chart-area" id="feeCollChart"></div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Collection by Mode</div></div>
    ${[
      {m:'Online/UPI',p:52,c:'var(--primary)'},
      {m:'Cash',p:28,c:'var(--success)'},
      {m:'Cheque',p:12,c:'var(--warning)'},
      {m:'DD/Bank Transfer',p:8,c:'var(--accent)'},
    ].map(x=>`<div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px"><span>${x.m}</span><strong>${x.p}%</strong></div>
      <div class="progress-bar"><div class="progress-fill" style="width:${x.p}%;background:${x.c}"></div></div>
    </div>`).join('')}
  </div>
</div>

<div class="card">
  <div class="card-header">
    <div class="card-title">Fee Records</div>
    <div style="display:flex;gap:8px">
      <button class="btn btn-outline btn-sm">Send Reminders</button>
      <button class="btn btn-outline btn-sm">Generate Receipts</button>
    </div>
  </div>
  <div class="filter-bar">
    <input class="form-control" placeholder="🔍 Search student..."/>
    <select class="form-control"><option>All Classes</option><option>Grade 8</option><option>Grade 10</option><option>Grade 12</option></select>
    <select class="form-control"><option>All Status</option><option>Paid</option><option>Partial</option><option>Pending</option><option>Overdue</option></select>
    <select class="form-control"><option>This Month</option><option>Last Month</option><option>This Year</option></select>
  </div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Student</th><th>Class</th><th>Fee Head</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${[
          {n:'Aryan Sharma',cl:'8-A',fh:'Tuition Fee',amt:'₹8,500',pd:'₹8,500',bal:'₹0',due:'31 May',s:'paid'},
          {n:'Priya Patel',cl:'5-B',fh:'Tuition + Transport',amt:'₹10,200',pd:'₹5,000',bal:'₹5,200',due:'31 May',s:'partial'},
          {n:'Rohan Mehta',cl:'11-Sci',fh:'Tuition + Hostel',amt:'₹22,000',pd:'₹0',bal:'₹22,000',due:'25 May',s:'overdue'},
          {n:'Sneha Roy',cl:'3-A',fh:'Tuition Fee',amt:'₹6,000',pd:'₹6,000',bal:'₹0',due:'31 May',s:'paid'},
          {n:'Karan Singh',cl:'9-A',fh:'Tuition + Activity',amt:'₹9,500',pd:'₹0',bal:'₹9,500',due:'31 May',s:'pending'},
          {n:'Ananya Das',cl:'6-B',fh:'Tuition Fee',amt:'₹7,000',pd:'₹7,000',bal:'₹0',due:'31 May',s:'paid'},
        ].map(r=>`<tr>
          <td><strong>${r.n}</strong></td><td>${r.cl}</td><td>${r.fh}</td>
          <td class="fw-600">${r.amt}</td><td style="color:var(--success)">${r.pd}</td>
          <td style="color:${r.bal==='₹0'?'var(--text-muted)':'var(--danger)'}">${r.bal}</td>
          <td>${r.due}</td>
          <td>${chip(r.s,r.s==='paid'?'success':r.s==='partial'?'warning':r.s==='overdue'?'danger':'primary')}</td>
          <td><div style="display:flex;gap:4px">
            <button class="btn btn-outline btn-sm"><i class="fas fa-receipt"></i></button>
            <button class="btn btn-success btn-sm" style="font-size:11px">Collect</button>
          </div></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

${modalHTML('collectFeeModal','Collect Fee',`
  <div class="form-group"><label class="form-label">Student</label><input class="form-control" placeholder="Search student name or ID..."/></div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Fee Head</label><select class="form-control"><option>Tuition Fee</option><option>Transport Fee</option><option>Hostel Fee</option><option>Activity Fee</option><option>Exam Fee</option></select></div>
    <div class="form-group"><label class="form-label">Amount</label><input class="form-control" type="number" placeholder="₹0.00"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Payment Mode</label><select class="form-control"><option>Cash</option><option>UPI</option><option>Cheque</option><option>Bank Transfer</option></select></div>
    <div class="form-group"><label class="form-label">Payment Date</label><input class="form-control" type="date"/></div>
  </div>
  <div class="form-group"><label class="form-label">Remarks</label><input class="form-control" placeholder="Optional note..."/></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('collectFeeModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-check"></i> Collect & Print Receipt</button>
  </div>
`)}
`);

// ── ATTENDANCE ───────────────────────────────────────────────
register('attendance', () => `
<div class="page-header">
  <div><div class="page-title">Attendance Management</div><div class="page-subtitle">Daily, monthly and subject-wise attendance tracking</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-download"></i> Export</button>
    <button class="btn btn-primary"><i class="fas fa-check-double"></i> Mark Bulk Attendance</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:"Today's Present",v:'1,208',icon:'fa-user-check',c:'#10b981',bg:'#d1fae5'},
    {l:'Absent Today',v:'76',icon:'fa-user-times',c:'#ef4444',bg:'#fee2e2'},
    {l:'On Leave',v:'18',icon:'fa-user-clock',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Avg Attendance %',v:'94.2%',icon:'fa-chart-line',c:'#4f46e5',bg:'#eef2ff'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="grid-2 mb-24">
  <div class="card">
    <div class="card-header"><div class="card-title">Take Attendance</div></div>
    <div class="form-row mb-16">
      <div class="form-group mb-0"><label class="form-label">Class</label><select class="form-control"><option>Grade 8 - Section A</option><option>Grade 9 - Section B</option><option>Grade 10 - Section A</option></select></div>
      <div class="form-group mb-0"><label class="form-label">Date</label><input class="form-control" type="date" value="${new Date().toISOString().split('T')[0]}"/></div>
    </div>
    <div class="table-wrapper" style="max-height:320px;overflow-y:auto">
      <table>
        <thead><tr><th>Roll</th><th>Student Name</th><th>Status</th><th>Remark</th></tr></thead>
        <tbody>
          ${Array.from({length:10},(_,i)=>{
            const names=['Aryan Sharma','Priya Patel','Rohan Mehta','Sneha Roy','Karan Singh','Ananya Das','Vikas Kumar','Pooja Nair','Rahul Jha','Meena Mishra'];
            const statuses=['present','present','present','absent','present','late','present','present','present','leave'];
            return `<tr>
              <td>${String(i+1).padStart(2,'0')}</td>
              <td><strong>${names[i]}</strong></td>
              <td><div style="display:flex;gap:6px">
                <label style="font-size:12px;cursor:pointer"><input type="radio" name="att${i}" ${statuses[i]==='present'?'checked':''}/> P</label>
                <label style="font-size:12px;cursor:pointer"><input type="radio" name="att${i}" ${statuses[i]==='absent'?'checked':''}/> A</label>
                <label style="font-size:12px;cursor:pointer"><input type="radio" name="att${i}" ${statuses[i]==='late'?'checked':''}/> L</label>
                <label style="font-size:12px;cursor:pointer"><input type="radio" name="att${i}" ${statuses[i]==='leave'?'checked':''}/> LV</label>
              </div></td>
              <td><input class="form-control" style="padding:5px 8px;font-size:12px" placeholder="Remark..."/></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end">
      <button class="btn btn-outline">Mark All Present</button>
      <button class="btn btn-primary"><i class="fas fa-save"></i> Save Attendance</button>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Class-wise Summary</div></div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Class</th><th>Total</th><th>Present</th><th>Absent</th><th>%</th></tr></thead>
        <tbody>
          ${[
            {cl:'Grade 8-A',t:42,p:40,a:2},
            {cl:'Grade 9-A',t:38,p:35,a:3},
            {cl:'Grade 10-A',t:45,p:42,a:3},
            {cl:'Grade 11-Sci',t:35,p:34,a:1},
            {cl:'Grade 12-Com',t:30,p:27,a:3},
            {cl:'Grade 5-B',t:44,p:44,a:0},
          ].map(r=>`<tr>
            <td><strong>${r.cl}</strong></td><td>${r.t}</td>
            <td style="color:var(--success)">${r.p}</td>
            <td style="color:var(--danger)">${r.a}</td>
            <td>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="progress-bar" style="flex:1"><div class="progress-fill" style="width:${Math.round(r.p/r.t*100)}%;background:var(--success)"></div></div>
                <span style="font-size:12px;font-weight:600">${Math.round(r.p/r.t*100)}%</span>
              </div>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="card">
  <div class="card-header"><div class="card-title">Students Below 75% Attendance</div></div>
  <div class="alert alert-warning"><i class="fas fa-exclamation-triangle"></i><div>22 students have attendance below 75%. Parents have been notified via SMS.</div></div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Student</th><th>Class</th><th>Present Days</th><th>Total Days</th><th>Attendance %</th><th>Action</th></tr></thead>
      <tbody>
        ${[
          {n:'Pooja Nair',cl:'10-A',p:42,t:60},
          {n:'Rahul Jha',cl:'8-B',p:38,t:60},
          {n:'Meena Mishra',cl:'9-A',p:40,t:60},
          {n:'Suresh Babu',cl:'12-Com',p:35,t:60},
        ].map(r=>`<tr>
          <td><strong>${r.n}</strong></td><td>${r.cl}</td>
          <td>${r.p}</td><td>${r.t}</td>
          <td>
            <span style="color:var(--danger);font-weight:700">${Math.round(r.p/r.t*100)}%</span>
            <div class="progress-bar" style="margin-top:4px"><div class="progress-fill" style="width:${Math.round(r.p/r.t*100)}%;background:var(--danger)"></div></div>
          </td>
          <td><button class="btn btn-outline btn-sm"><i class="fas fa-paper-plane"></i> Notify Parent</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>
`);

// ── EXAMS ────────────────────────────────────────────────────
register('exams', () => `
<div class="page-header">
  <div><div class="page-title">Exams & Results</div><div class="page-subtitle">Schedule exams, enter marks, generate report cards</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-file-pdf"></i> Report Cards</button>
    <button class="btn btn-primary" onclick="openModal('addExamModal')"><i class="fas fa-plus"></i> Schedule Exam</button>
  </div>
</div>

<div class="tabs" id="examTabs">
  <button class="tab active" data-tab="schedule">Exam Schedule</button>
  <button class="tab" data-tab="marks">Enter Marks</button>
  <button class="tab" data-tab="results">Results</button>
  <button class="tab" data-tab="reportcard">Report Cards</button>
</div>

<div class="tab-content active" id="tab-schedule">
  <div class="card mb-16">
    <div class="card-header"><div class="card-title">Upcoming Exams</div></div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Exam Name</th><th>Class</th><th>Subject</th><th>Date</th><th>Time</th><th>Duration</th><th>Room</th><th>Status</th></tr></thead>
        <tbody>
          ${[
            {e:'Unit Test 3',cl:'Grade 8',sub:'Mathematics',d:'05 Jun 2025',t:'9:00 AM',dur:'2 hrs',rm:'Room 101',s:'upcoming'},
            {e:'Unit Test 3',cl:'Grade 8',sub:'Science',d:'06 Jun 2025',t:'9:00 AM',dur:'2 hrs',rm:'Room 102',s:'upcoming'},
            {e:'Half Yearly',cl:'Grade 10',sub:'All Subjects',d:'15 Jun 2025',t:'8:30 AM',dur:'3 hrs',rm:'Hall A',s:'upcoming'},
            {e:'Board Prep',cl:'Grade 12',sub:'Physics',d:'12 Jun 2025',t:'10:00 AM',dur:'3 hrs',rm:'Hall B',s:'upcoming'},
            {e:'Unit Test 2',cl:'Grade 5',sub:'English',d:'20 May 2025',t:'9:00 AM',dur:'1.5 hrs',rm:'Room 201',s:'completed'},
          ].map(r=>`<tr>
            <td><strong>${r.e}</strong></td><td>${r.cl}</td><td>${r.sub}</td>
            <td>${r.d}</td><td>${r.t}</td><td>${r.dur}</td><td>${r.rm}</td>
            <td>${chip(r.s,r.s==='upcoming'?'primary':'success')}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="tab-content" id="tab-marks">
  <div class="card">
    <div class="filter-bar">
      <select class="form-control"><option>Grade 8 - Section A</option></select>
      <select class="form-control"><option>Mathematics</option><option>Science</option></select>
      <select class="form-control"><option>Unit Test 3</option><option>Half Yearly</option></select>
      <button class="btn btn-primary btn-sm">Load</button>
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Roll</th><th>Student</th><th>Max Marks</th><th>Marks Obtained</th><th>Grade</th><th>Remarks</th></tr></thead>
        <tbody>
          ${Array.from({length:6},(_,i)=>{
            const names=['Aryan Sharma','Priya Patel','Rohan Mehta','Sneha Roy','Karan Singh','Ananya Das'];
            const marks=[87,72,91,65,78,88];
            const grades=['A','B+','A+','B','A-','A'];
            return `<tr>
              <td>${String(i+1).padStart(2,'0')}</td>
              <td><strong>${names[i]}</strong></td>
              <td>100</td>
              <td><input class="form-control" style="width:80px;padding:5px 8px" value="${marks[i]}"/></td>
              <td>${chip(grades[i],'primary')}</td>
              <td><input class="form-control" style="font-size:12px;padding:5px 8px" placeholder="Remark..."/></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px">
      <button class="btn btn-outline">Save Draft</button>
      <button class="btn btn-primary"><i class="fas fa-check"></i> Submit Marks</button>
    </div>
  </div>
</div>

<div class="tab-content" id="tab-results">
  <div class="card">
    <div class="card-header"><div class="card-title">Grade 8-A — Unit Test 3 Results</div></div>
    <div class="grid-2 mb-16">
      ${[
        {l:'Class Average',v:'76.4%',c:'var(--primary)'},
        {l:'Highest Score',v:'95%',c:'var(--success)'},
        {l:'Lowest Score',v:'48%',c:'var(--danger)'},
        {l:'Pass Rate',v:'96.2%',c:'var(--warning)'},
      ].map(s=>`<div style="background:var(--surface-2);border-radius:var(--radius-sm);padding:14px;text-align:center">
        <div style="font-size:22px;font-weight:800;color:${s.c}">${s.v}</div>
        <div style="font-size:12px;color:var(--text-muted)">${s.l}</div>
      </div>`).join('')}
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Rank</th><th>Student</th><th>Maths</th><th>Science</th><th>English</th><th>SST</th><th>Total</th><th>%</th><th>Grade</th></tr></thead>
        <tbody>
          ${[
            {r:1,n:'Rohan Mehta',m:91,s:88,e:92,sst:85,g:'A+'},
            {r:2,n:'Aryan Sharma',m:87,s:82,e:88,sst:80,g:'A'},
            {r:3,n:'Ananya Das',m:88,s:79,e:84,sst:76,g:'A'},
            {r:4,n:'Priya Patel',m:72,s:75,e:80,sst:74,g:'B+'},
            {r:5,n:'Karan Singh',m:78,s:71,e:76,sst:70,g:'B+'},
          ].map(r=>{
            const tot=r.m+r.s+r.e+r.sst;
            return `<tr>
              <td><strong>#${r.r}</strong></td>
              <td><strong>${r.n}</strong></td>
              <td>${r.m}</td><td>${r.s}</td><td>${r.e}</td><td>${r.sst}</td>
              <td><strong>${tot}/400</strong></td>
              <td><strong>${(tot/4).toFixed(1)}%</strong></td>
              <td>${chip(r.g,'primary')}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="tab-content" id="tab-reportcard">
  <div class="card">
    <div class="card-header"><div class="card-title">Generate Report Cards</div></div>
    <div class="alert alert-info"><i class="fas fa-info-circle"></i><div>Select class and exam to generate and download individual or bulk report cards.</div></div>
    <div class="form-row" style="max-width:500px">
      <div class="form-group"><label class="form-label">Class</label><select class="form-control"><option>Grade 8-A</option><option>Grade 10-A</option></select></div>
      <div class="form-group"><label class="form-label">Exam</label><select class="form-control"><option>Unit Test 3</option><option>Half Yearly</option><option>Annual</option></select></div>
    </div>
    <div style="display:flex;gap:10px">
      <button class="btn btn-primary"><i class="fas fa-file-pdf"></i> Generate All PDFs</button>
      <button class="btn btn-outline"><i class="fas fa-envelope"></i> Email to Parents</button>
      <button class="btn btn-outline"><i class="fas fa-print"></i> Print All</button>
    </div>
  </div>
</div>

${modalHTML('addExamModal','Schedule Exam',`
  <div class="form-row">
    <div class="form-group"><label class="form-label">Exam Name</label><input class="form-control" placeholder="e.g. Unit Test 3"/></div>
    <div class="form-group"><label class="form-label">Class</label><select class="form-control"><option>Grade 8</option><option>Grade 10</option><option>Grade 12</option></select></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Subject</label><select class="form-control"><option>Mathematics</option><option>Science</option><option>English</option><option>All Subjects</option></select></div>
    <div class="form-group"><label class="form-label">Max Marks</label><input class="form-control" type="number" value="100"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Date</label><input class="form-control" type="date"/></div>
    <div class="form-group"><label class="form-label">Time</label><input class="form-control" type="time" value="09:00"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Duration</label><input class="form-control" placeholder="e.g. 2 Hours"/></div>
    <div class="form-group"><label class="form-label">Venue/Room</label><input class="form-control" placeholder="Room number"/></div>
  </div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('addExamModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-save"></i> Schedule Exam</button>
  </div>
`)}
`);

// ── ADMISSIONS / CRM ─────────────────────────────────────────
register('admissions', () => `
<div class="page-header">
  <div><div class="page-title">Admissions</div><div class="page-subtitle">Manage new admissions, documents and onboarding</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-download"></i> Export</button>
    <button class="btn btn-primary" onclick="openModal('newAdmissionModal')"><i class="fas fa-plus"></i> New Admission</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Applications',v:'84',icon:'fa-file-alt',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Confirmed',v:'52',icon:'fa-check-circle',c:'#10b981',bg:'#d1fae5'},
    {l:'In Progress',v:'24',icon:'fa-hourglass-half',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Rejected/Withdrawn',v:'8',icon:'fa-times-circle',c:'#ef4444',bg:'#fee2e2'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card mb-24">
  <div class="card-header"><div class="card-title">Admission Pipeline</div></div>
  <div class="kanban" id="admKanban">
    ${[
      {col:'Enquiry',color:'var(--accent)',items:[
        {n:'Akash Yadav',cl:'Grade 7',d:'01 Jun'},
        {n:'Tanvi Reddy',cl:'Grade 4',d:'31 May'},
      ]},
      {col:'Application',color:'var(--purple)',items:[
        {n:'Farhan Khan',cl:'Grade 9',d:'29 May'},
        {n:'Divya Iyer',cl:'Grade 6',d:'28 May'},
        {n:'Rohit Puri',cl:'Grade 11',d:'27 May'},
      ]},
      {col:'Documents',color:'var(--warning)',items:[
        {n:'Simran Gill',cl:'Grade 3',d:'26 May'},
        {n:'Aditya Nair',cl:'Grade 8',d:'25 May'},
      ]},
      {col:'Confirmed',color:'var(--success)',items:[
        {n:'Neha Kapoor',cl:'Grade 5',d:'24 May'},
        {n:'Vivek Sharma',cl:'Grade 10',d:'23 May'},
        {n:'Prachi Jain',cl:'Grade 2',d:'22 May'},
      ]},
    ].map(col=>`
      <div class="kanban-col">
        <div class="kanban-col-header">
          <span class="kanban-col-title" style="color:${col.color}">${col.col}</span>
          <span class="kanban-count">${col.items.length}</span>
        </div>
        ${col.items.map(c=>`<div class="kanban-card">
          <div class="kanban-card-title">${c.n}</div>
          <div class="kanban-card-meta"><i class="fas fa-graduation-cap" style="font-size:10px"></i> ${c.cl} · ${c.d}</div>
        </div>`).join('')}
        <button class="btn btn-outline btn-sm w-full" style="margin-top:6px"><i class="fas fa-plus"></i> Add</button>
      </div>`).join('')}
  </div>
</div>

${modalHTML('newAdmissionModal','New Admission Application',`
  <div class="form-row">
    <div class="form-group"><label class="form-label">Student Name</label><input class="form-control" placeholder="Full name"/></div>
    <div class="form-group"><label class="form-label">Applying for Class</label><select class="form-control"><option>Grade 1</option><option>Grade 5</option><option>Grade 8</option><option>Grade 10</option></select></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Date of Birth</label><input class="form-control" type="date"/></div>
    <div class="form-group"><label class="form-label">Gender</label><select class="form-control"><option>Male</option><option>Female</option><option>Other</option></select></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Parent Name</label><input class="form-control" placeholder="Father/Mother"/></div>
    <div class="form-group"><label class="form-label">Mobile</label><input class="form-control" placeholder="Contact number"/></div>
  </div>
  <div class="form-group"><label class="form-label">Email</label><input class="form-control" type="email" placeholder="parent@email.com"/></div>
  <div class="form-group"><label class="form-label">Previous School</label><input class="form-control" placeholder="Last attended school"/></div>
  <div class="form-group"><label class="form-label">Source</label><select class="form-control"><option>Walk-in</option><option>Website</option><option>Referral</option><option>Social Media</option><option>Google Ad</option></select></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('newAdmissionModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-save"></i> Submit Application</button>
  </div>
`)}
`);

// ── LEADS (CRM) ──────────────────────────────────────────────
register('leads', () => `
<div class="page-header">
  <div><div class="page-title">Leads Pipeline</div><div class="page-subtitle">CRM — Track and convert prospective student leads</div></div>
  <div class="page-actions">
    <button class="btn btn-primary" onclick="openModal('addLeadModal')"><i class="fas fa-plus"></i> Add Lead</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(5,1fr)">
  ${[
    {l:'Total Leads',v:'148',c:'#4f46e5',bg:'#eef2ff'},
    {l:'New',v:'32',c:'#06b6d4',bg:'#ecfeff'},
    {l:'Contacted',v:'54',c:'#8b5cf6',bg:'#ede9fe'},
    {l:'Interested',v:'38',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Converted',v:'24',c:'#10b981',bg:'#d1fae5'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-value" style="color:${s.c}">${s.v}</div>
    <div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card mb-24">
  <div class="card-header"><div class="card-title">Lead Conversion Funnel</div></div>
  <div style="display:flex;flex-direction:column;gap:8px;max-width:600px">
    ${[
      {l:'Enquiry Received',v:148,max:148,c:'var(--accent)'},
      {l:'Initial Contact Made',v:112,max:148,c:'var(--purple)'},
      {l:'School Visit / Demo',v:78,max:148,c:'var(--warning)'},
      {l:'Application Submitted',v:52,max:148,c:'var(--primary)'},
      {l:'Admission Confirmed',v:24,max:148,c:'var(--success)'},
    ].map(x=>`<div style="display:flex;align-items:center;gap:12px">
      <span style="width:200px;font-size:13px">${x.l}</span>
      <div class="progress-bar" style="flex:1;height:16px;border-radius:4px"><div class="progress-fill" style="width:${Math.round(x.v/x.max*100)}%;background:${x.c};height:100%"></div></div>
      <span style="width:40px;text-align:right;font-weight:700;font-size:13px">${x.v}</span>
    </div>`).join('')}
  </div>
</div>

<div class="card">
  <div class="filter-bar">
    <input class="form-control" placeholder="🔍 Search leads..."/>
    <select class="form-control"><option>All Stages</option><option>New</option><option>Contacted</option><option>Interested</option><option>Converted</option><option>Lost</option></select>
    <select class="form-control"><option>All Sources</option><option>Website</option><option>Walk-in</option><option>Referral</option><option>Social Media</option></select>
  </div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Name</th><th>For Class</th><th>Contact</th><th>Source</th><th>Assigned To</th><th>Stage</th><th>Follow-up</th><th>Actions</th></tr></thead>
      <tbody>
        ${[
          {n:'Rakesh Verma (for son)',cl:'Grade 6',ph:'9876540001',src:'Website',asgn:'Mr. Anil',stage:'interested',fu:'03 Jun'},
          {n:'Meena Reddy',cl:'Grade 2',ph:'9876540002',src:'Referral',asgn:'Ms. Kavitha',stage:'contacted',fu:'02 Jun'},
          {n:'Suresh Pillai',cl:'Grade 9',ph:'9876540003',src:'Walk-in',asgn:'Mr. Deepak',stage:'new',fu:'Today'},
          {n:'Asha Nambiar',cl:'Grade 4',ph:'9876540004',src:'Social Media',asgn:'Mrs. Sunita',stage:'converted',fu:'—'},
          {n:'Farooq Ahmed',cl:'Grade 11',ph:'9876540005',src:'Google Ad',asgn:'Mr. Anil',stage:'interested',fu:'04 Jun'},
        ].map(r=>`<tr>
          <td><strong>${r.n}</strong></td><td>${r.cl}</td>
          <td><small>${r.ph}</small></td><td>${r.src}</td><td>${r.asgn}</td>
          <td>${chip(r.stage,r.stage==='new'?'accent':r.stage==='contacted'?'purple':r.stage==='interested'?'warning':r.stage==='converted'?'success':'danger')}</td>
          <td style="font-size:12px">${r.fu}</td>
          <td><div style="display:flex;gap:4px">
            <button class="btn btn-outline btn-sm btn-icon" title="Call"><i class="fas fa-phone"></i></button>
            <button class="btn btn-outline btn-sm btn-icon" title="Message"><i class="fas fa-sms"></i></button>
            <button class="btn btn-primary btn-sm" style="font-size:11px">Update</button>
          </div></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

${modalHTML('addLeadModal','Add New Lead',`
  <div class="form-row">
    <div class="form-group"><label class="form-label">Parent/Guardian Name</label><input class="form-control" placeholder="Contact person"/></div>
    <div class="form-group"><label class="form-label">Phone</label><input class="form-control" placeholder="Mobile number"/></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Student Name</label><input class="form-control" placeholder="Child's name"/></div>
    <div class="form-group"><label class="form-label">Enquiry for Class</label><select class="form-control"><option>Grade 1</option><option>Grade 5</option><option>Grade 8</option><option>Grade 10</option></select></div>
  </div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Source</label><select class="form-control"><option>Walk-in</option><option>Website</option><option>Referral</option><option>Social Media</option><option>Google Ad</option></select></div>
    <div class="form-group"><label class="form-label">Assign To</label><select class="form-control"><option>Mr. Anil</option><option>Ms. Kavitha</option><option>Mr. Deepak</option></select></div>
  </div>
  <div class="form-group"><label class="form-label">Notes</label><textarea class="form-control" rows="2" placeholder="Initial notes..."></textarea></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('addLeadModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-save"></i> Save Lead</button>
  </div>
`)}
`);

// ── TIMETABLE ─────────────────────────────────────────────────
register('timetable', () => {
  const periods = ['Period 1\n8:00-8:45','Period 2\n8:45-9:30','Period 3\n9:45-10:30','Period 4\n10:30-11:15','Period 5\n11:30-12:15','Period 6\n12:15-1:00'];
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const subjects = [
    ['Math','Science','English','SST','Hindi','PT'],
    ['Science','Math','Hindi','English','PT','Art'],
    ['English','SST','Math','Science','Art','Music'],
    ['Hindi','English','Science','Math','SST','Library'],
    ['SST','Hindi','PT','Art','Math','English'],
    ['PT','Math','SST','Hindi','Science','English'],
  ];
  const colors = {Math:'#4f46e5',Science:'#10b981',English:'#f59e0b',SST:'#06b6d4',Hindi:'#8b5cf6',PT:'#ec4899',Art:'#ef4444',Music:'#0ea5e9',Library:'#14b8a6'};
  return `
<div class="page-header">
  <div><div class="page-title">Timetable</div><div class="page-subtitle">Manage class schedules, periods, and teacher assignments</div></div>
  <div class="page-actions">
    <select class="form-control" style="width:180px"><option>Grade 8 - Section A</option><option>Grade 9 - Section A</option><option>Grade 10 - Section A</option></select>
    <button class="btn btn-outline"><i class="fas fa-print"></i> Print</button>
    <button class="btn btn-primary"><i class="fas fa-edit"></i> Edit Timetable</button>
  </div>
</div>

<div class="card">
  <div style="overflow-x:auto">
    <table style="min-width:700px">
      <thead><tr>
        <th style="width:90px">Day</th>
        ${periods.map(p=>`<th style="text-align:center;white-space:pre-line;font-size:11px">${p}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${days.map((day,di)=>`<tr>
          <td><strong>${day}</strong></td>
          ${subjects[di].map(sub=>`<td style="text-align:center;padding:6px">
            <div style="background:${colors[sub]}18;color:${colors[sub]};border:1px solid ${colors[sub]}40;border-radius:8px;padding:6px 4px;font-size:12px;font-weight:600">${sub}</div>
          </td>`).join('')}
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<div class="grid-2 mt-16">
  <div class="card">
    <div class="card-header"><div class="card-title">Subject Color Legend</div></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      ${Object.entries(colors).map(([s,c])=>`<div style="display:flex;align-items:center;gap:6px;background:${c}18;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:600;color:${c};border:1px solid ${c}40">
        <div style="width:8px;height:8px;border-radius:50%;background:${c}"></div>${s}
      </div>`).join('')}
    </div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Period Summary</div></div>
    <ul class="info-list">
      <li><span class="key">Total Periods/Week</span><span class="val">36</span></li>
      <li><span class="key">Working Days</span><span class="val">Mon–Sat</span></li>
      <li><span class="key">Assembly</span><span class="val">7:45–8:00 AM</span></li>
      <li><span class="key">Lunch Break</span><span class="val">1:00–1:45 PM</span></li>
      <li><span class="key">Dismissal</span><span class="val">3:30 PM</span></li>
    </ul>
  </div>
</div>`;
});

// ── REPORTS ──────────────────────────────────────────────────
register('reports', () => `
<div class="page-header">
  <div><div class="page-title">Reports & Analytics</div><div class="page-subtitle">Comprehensive insights across all modules</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-download"></i> Download All</button>
    <button class="btn btn-primary"><i class="fas fa-chart-bar"></i> Custom Report</button>
  </div>
</div>

<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin-bottom:24px">
  ${[
    {icon:'fa-user-graduate',title:'Student Reports',desc:'Enrollment, demographics, performance trends',c:'#4f46e5',bg:'#eef2ff'},
    {icon:'fa-clipboard-check',title:'Attendance Reports',desc:'Daily, monthly, class-wise, subject-wise',c:'#10b981',bg:'#d1fae5'},
    {icon:'fa-dollar-sign',title:'Finance Reports',desc:'Fee collection, expenses, P&L, balance sheet',c:'#f59e0b',bg:'#fef3c7'},
    {icon:'fa-file-alt',title:'Exam Reports',desc:'Results, rank lists, grade distribution',c:'#8b5cf6',bg:'#ede9fe'},
    {icon:'fa-user-plus',title:'Admission Reports',desc:'Leads, conversions, source analysis',c:'#06b6d4',bg:'#ecfeff'},
    {icon:'fa-bus',title:'Transport Reports',desc:'Route utilization, vehicle logs',c:'#ec4899',bg:'#fce7f3'},
    {icon:'fa-book-open',title:'Library Reports',desc:'Issued books, returns, overdue',c:'#0ea5e9',bg:'#e0f2fe'},
    {icon:'fa-id-badge',title:'HR & Payroll Reports',desc:'Staff attendance, payroll, leaves',c:'#ef4444',bg:'#fee2e2'},
  ].map(r=>`<div class="card" style="cursor:pointer;transition:all .2s" onmouseenter="this.style.transform='translateY(-2px)';this.style.boxShadow='var(--shadow-md)'" onmouseleave="this.style.transform='';this.style.boxShadow=''">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:12px">
      <div style="width:44px;height:44px;border-radius:12px;background:${r.bg};color:${r.c};display:flex;align-items:center;justify-content:center;font-size:18px"><i class="fas ${r.icon}"></i></div>
      <div><div style="font-weight:700;font-size:14px">${r.title}</div></div>
    </div>
    <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px">${r.desc}</p>
    <button class="btn btn-outline btn-sm w-full"><i class="fas fa-arrow-right"></i> Generate Report</button>
  </div>`).join('')}
</div>

<div class="grid-2">
  <div class="card">
    <div class="card-header"><div class="card-title">Annual Fee Collection Trend</div></div>
    <div class="chart-area" id="repFeeChart"></div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Student Enrollment Trend</div></div>
    <div class="chart-area" id="repEnrollChart"></div>
  </div>
</div>
`);

// ── LIBRARY ──────────────────────────────────────────────────
register('library', () => `
<div class="page-header">
  <div><div class="page-title">Library</div><div class="page-subtitle">Manage books, members, and issue/return records</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-barcode"></i> Scan Book</button>
    <button class="btn btn-primary" onclick="openModal('issueBookModal')"><i class="fas fa-plus"></i> Issue Book</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Books',v:'4,820',icon:'fa-books',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Issued',v:'312',icon:'fa-book-reader',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Available',v:'4,508',icon:'fa-check-circle',c:'#10b981',bg:'#d1fae5'},
    {l:'Overdue',v:'28',icon:'fa-exclamation',c:'#ef4444',bg:'#fee2e2'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card mb-16">
  <div class="card-header"><div class="card-title">Book Catalog</div></div>
  <div class="filter-bar">
    <input class="form-control" placeholder="🔍 Search by title, author, ISBN..."/>
    <select class="form-control"><option>All Categories</option><option>Mathematics</option><option>Science</option><option>Literature</option><option>History</option><option>Reference</option></select>
    <select class="form-control"><option>All Status</option><option>Available</option><option>Issued</option><option>Overdue</option></select>
  </div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Copies</th><th>Available</th><th>Status</th></tr></thead>
      <tbody>
        ${[
          {t:'NCERT Mathematics Class 10',a:'NCERT',cat:'Mathematics',isbn:'978-81-7450-502-4',cop:8,avail:5},
          {t:'Wings of Fire',a:'APJ Abdul Kalam',cat:'Biography',isbn:'978-81-7371-146-6',cop:5,avail:3},
          {t:'The Alchemist',a:'Paulo Coelho',cat:'Literature',isbn:'978-0-06-112241-5',cop:4,avail:4},
          {t:'NCERT Science Class 9',a:'NCERT',cat:'Science',isbn:'978-81-7450-400-3',cop:10,avail:7},
          {t:'Indian Polity',a:'M. Laxmikanth',cat:'Reference',isbn:'978-93-5260-313-4',cop:3,avail:0},
        ].map(r=>`<tr>
          <td><strong>${r.t}</strong></td><td>${r.a}</td><td>${r.cat}</td>
          <td style="font-size:11.5px;color:var(--text-muted)">${r.isbn}</td>
          <td>${r.cop}</td>
          <td style="font-weight:700;color:${r.avail>0?'var(--success)':'var(--danger)'}">${r.avail}</td>
          <td>${chip(r.avail>0?'available':'all issued',r.avail>0?'success':'danger')}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<div class="card">
  <div class="card-header"><div class="card-title">Overdue Returns</div></div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Student</th><th>Book</th><th>Issue Date</th><th>Due Date</th><th>Days Overdue</th><th>Fine</th><th>Action</th></tr></thead>
      <tbody>
        ${[
          {s:'Aryan Sharma',b:'Wings of Fire',iss:'10 May',due:'24 May',days:8,fine:'₹40'},
          {s:'Priya Patel',b:'The Alchemist',iss:'05 May',due:'19 May',days:13,fine:'₹65'},
          {s:'Karan Singh',b:'NCERT Math 9',iss:'12 May',due:'26 May',days:6,fine:'₹30'},
        ].map(r=>`<tr>
          <td><strong>${r.s}</strong></td><td>${r.b}</td>
          <td>${r.iss}</td><td style="color:var(--danger)">${r.due}</td>
          <td style="color:var(--danger);font-weight:700">+${r.days} days</td>
          <td style="color:var(--warning);font-weight:700">${r.fine}</td>
          <td><button class="btn btn-success btn-sm">Mark Returned</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

${modalHTML('issueBookModal','Issue Book',`
  <div class="form-group"><label class="form-label">Member (Student/Staff)</label><input class="form-control" placeholder="Search by name or ID..."/></div>
  <div class="form-group"><label class="form-label">Book</label><input class="form-control" placeholder="Search by title or ISBN..."/></div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Issue Date</label><input class="form-control" type="date" value="${new Date().toISOString().split('T')[0]}"/></div>
    <div class="form-group"><label class="form-label">Return Date</label><input class="form-control" type="date"/></div>
  </div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('issueBookModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-check"></i> Issue Book</button>
  </div>
`)}
`);

// ── TRANSPORT ─────────────────────────────────────────────────
register('transport', () => `
<div class="page-header">
  <div><div class="page-title">Transport Management</div><div class="page-subtitle">Manage routes, vehicles, drivers, and student tracking</div></div>
  <div class="page-actions">
    <button class="btn btn-primary"><i class="fas fa-plus"></i> Add Route</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Routes',v:'14',icon:'fa-route',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Vehicles',v:'16',icon:'fa-bus',c:'#06b6d4',bg:'#ecfeff'},
    {l:'Students Using Bus',v:'428',icon:'fa-user-graduate',c:'#10b981',bg:'#d1fae5'},
    {l:'Active Drivers',v:'16',icon:'fa-id-card',c:'#f59e0b',bg:'#fef3c7'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card">
  <div class="card-header"><div class="card-title">Routes & Vehicles</div></div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Route</th><th>Vehicle No.</th><th>Driver</th><th>Driver Phone</th><th>Students</th><th>Capacity</th><th>Morning Pickup</th><th>Evening Drop</th><th>Status</th></tr></thead>
      <tbody>
        ${[
          {r:'Route 1 – North Zone',v:'KA-01-AB-1234',d:'Ramu Yadav',ph:'9876501001',s:32,cap:40,mp:'7:00 AM',ed:'4:00 PM',st:'active'},
          {r:'Route 2 – South Zone',v:'KA-01-CD-5678',d:'Suresh Kumar',ph:'9876501002',s:28,cap:35,mp:'7:15 AM',ed:'4:15 PM',st:'active'},
          {r:'Route 3 – East Zone',v:'KA-01-EF-9012',d:'Mohan Das',ph:'9876501003',s:35,cap:40,mp:'7:05 AM',ed:'4:05 PM',st:'active'},
          {r:'Route 4 – West Zone',v:'KA-01-GH-3456',d:'Ramesh Nair',ph:'9876501004',s:22,cap:35,mp:'7:20 AM',ed:'4:20 PM',st:'maintenance'},
        ].map(r=>`<tr>
          <td><strong>${r.r}</strong></td><td style="font-size:12px">${r.v}</td>
          <td>${r.d}</td><td style="font-size:12px">${r.ph}</td>
          <td><strong>${r.s}</strong>/${r.cap}</td>
          <td><div class="progress-bar"><div class="progress-fill" style="width:${Math.round(r.s/r.cap*100)}%;background:var(--primary)"></div></div></td>
          <td>${r.mp}</td><td>${r.ed}</td>
          <td>${chip(r.st,r.st==='active'?'success':'warning')}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>
`);

// ── PAYROLL ───────────────────────────────────────────────────
register('payroll', () => `
<div class="page-header">
  <div><div class="page-title">Payroll</div><div class="page-subtitle">Process salaries, allowances, and generate payslips</div></div>
  <div class="page-actions">
    <button class="btn btn-outline"><i class="fas fa-file-pdf"></i> Payslips</button>
    <button class="btn btn-primary"><i class="fas fa-calculator"></i> Process Payroll</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'Total Salary (Jun)',v:'₹8.4L',icon:'fa-money-bill-wave',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Staff Count',v:'87',icon:'fa-users',c:'#10b981',bg:'#d1fae5'},
    {l:'Processed',v:'72',icon:'fa-check-circle',c:'#06b6d4',bg:'#ecfeff'},
    {l:'Pending',v:'15',icon:'fa-hourglass',c:'#f59e0b',bg:'#fef3c7'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="card">
  <div class="filter-bar">
    <select class="form-control"><option>June 2025</option><option>May 2025</option><option>April 2025</option></select>
    <select class="form-control"><option>All Departments</option><option>Teaching</option><option>Non-Teaching</option><option>Admin</option></select>
    <select class="form-control"><option>All Status</option><option>Paid</option><option>Pending</option></select>
  </div>
  <div class="table-wrapper">
    <table>
      <thead><tr><th>Employee</th><th>Designation</th><th>Basic</th><th>HRA</th><th>Allowances</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${[
          {n:'Dr. Ramesh Gupta',d:'Sr. Teacher',b:'45,000',h:'15,000',al:'8,500',ded:'6,820',net:'61,680',s:'paid'},
          {n:'Mrs. Sunita Joshi',d:'Teacher',b:'38,000',h:'12,000',al:'7,000',ded:'5,510',net:'51,490',s:'paid'},
          {n:'Mr. Anil Verma',d:'HOD-English',b:'50,000',h:'16,000',al:'9,000',ded:'7,500',net:'67,500',s:'pending'},
          {n:'Ms. Kavitha R.',d:'Teacher',b:'35,000',h:'11,000',al:'6,500',ded:'4,975',net:'47,525',s:'paid'},
          {n:'Mr. Deepak Tiwari',d:'Teacher',b:'40,000',h:'13,000',al:'7,500',ded:'6,075',net:'54,425',s:'pending'},
        ].map(r=>`<tr>
          <td><strong>${r.n}</strong></td><td style="font-size:12px;color:var(--text-muted)">${r.d}</td>
          <td>₹${r.b}</td><td>₹${r.h}</td><td>₹${r.al}</td>
          <td style="color:var(--danger)">-₹${r.ded}</td>
          <td style="font-weight:700;color:var(--primary)">₹${r.net}</td>
          <td>${chip(r.s,r.s==='paid'?'success':'warning')}</td>
          <td><div style="display:flex;gap:4px">
            <button class="btn btn-outline btn-sm"><i class="fas fa-file-pdf"></i></button>
            <button class="btn btn-primary btn-sm" style="font-size:11px">${r.s==='paid'?'View':'Pay Now'}</button>
          </div></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>
`);

// ── COMMUNICATION ─────────────────────────────────────────────
register('communication', () => `
<div class="page-header">
  <div><div class="page-title">Communication</div><div class="page-subtitle">Send SMS, emails, push notifications and announcements</div></div>
  <div class="page-actions">
    <button class="btn btn-primary" onclick="openModal('composeModal')"><i class="fas fa-paper-plane"></i> Compose Message</button>
  </div>
</div>

<div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
  ${[
    {l:'SMS Sent This Month',v:'2,840',icon:'fa-sms',c:'#4f46e5',bg:'#eef2ff'},
    {l:'Emails Sent',v:'1,230',icon:'fa-envelope',c:'#10b981',bg:'#d1fae5'},
    {l:'Push Notifications',v:'4,560',icon:'fa-bell',c:'#f59e0b',bg:'#fef3c7'},
    {l:'Avg Open Rate',v:'78%',icon:'fa-chart-line',c:'#06b6d4',bg:'#ecfeff'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-top"><div class="stat-icon" style="background:${s.bg};color:${s.c}"><i class="fas ${s.icon}"></i></div></div>
    <div class="stat-value">${s.v}</div><div class="stat-label">${s.l}</div>
  </div>`).join('')}
</div>

<div class="grid-2 mb-24">
  <div class="card">
    <div class="card-header"><div class="card-title">Quick Compose</div></div>
    <div class="form-group"><label class="form-label">Recipients</label>
      <select class="form-control"><option>All Students</option><option>All Parents</option><option>All Teachers</option><option>Grade 8</option><option>Grade 10</option><option>Custom Group</option></select>
    </div>
    <div class="form-group"><label class="form-label">Channel</label>
      <div style="display:flex;gap:8px">
        ${['SMS','Email','App Notification','WhatsApp'].map(c=>`<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;background:var(--surface-2);padding:6px 12px;border-radius:var(--radius-sm);border:1.5px solid var(--border)"><input type="checkbox" ${c==='SMS'||c==='App Notification'?'checked':''}/>${c}</label>`).join('')}
      </div>
    </div>
    <div class="form-group"><label class="form-label">Subject</label><input class="form-control" placeholder="Message subject..."/></div>
    <div class="form-group"><label class="form-label">Message</label><textarea class="form-control" rows="4" placeholder="Type your message here..."></textarea></div>
    <div style="display:flex;justify-content:flex-end;gap:8px">
      <button class="btn btn-outline">Schedule</button>
      <button class="btn btn-primary"><i class="fas fa-paper-plane"></i> Send Now</button>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Message History</div></div>
    ${[
      {t:'Fee Reminder – June 2025',to:'All Parents',ch:'SMS + Email',d:'01 Jun 2025',r:'1,284 sent'},
      {t:'Exam Schedule Released',to:'Grade 8-12',ch:'App Notification',d:'30 May 2025',r:'680 sent'},
      {t:'Holiday Notice – Jun 5',to:'All',ch:'SMS + App',d:'29 May 2025',r:'2,100 sent'},
      {t:'Annual Day Invitation',to:'All Parents',ch:'Email',d:'25 May 2025',r:'1,100 sent'},
      {t:'Attendance Alert',to:'20 Parents',ch:'SMS',d:'20 May 2025',r:'20 sent'},
    ].map(m=>`<div style="padding:12px 0;border-bottom:1px solid var(--border-light)">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <strong style="font-size:13px">${m.t}</strong>
        <span style="font-size:11px;color:var(--text-muted)">${m.d}</span>
      </div>
      <div style="font-size:12px;color:var(--text-muted)">To: ${m.to} · ${m.ch} · ${m.r}</div>
    </div>`).join('')}
  </div>
</div>

${modalHTML('composeModal','Compose Message',`
  <div class="form-group"><label class="form-label">To</label><select class="form-control"><option>All Students</option><option>All Parents</option><option>All Teachers</option><option>Specific Class</option></select></div>
  <div class="form-group"><label class="form-label">Via</label><select class="form-control"><option>SMS</option><option>Email</option><option>App Push</option><option>WhatsApp</option></select></div>
  <div class="form-group"><label class="form-label">Subject</label><input class="form-control" placeholder="Subject..."/></div>
  <div class="form-group"><label class="form-label">Message</label><textarea class="form-control" rows="5" placeholder="Your message..."></textarea></div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('composeModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-paper-plane"></i> Send</button>
  </div>
`)}
`);

// ── SETTINGS ──────────────────────────────────────────────────
register('settings', () => `
<div class="page-header">
  <div><div class="page-title">Settings</div><div class="page-subtitle">Configure school profile, modules, and system preferences</div></div>
  <div class="page-actions"><button class="btn btn-primary"><i class="fas fa-save"></i> Save Changes</button></div>
</div>

<div class="grid-cols-3-1">
  <div>
    <div class="card mb-16">
      <div class="card-header"><div class="card-title"><i class="fas fa-school" style="color:var(--primary);margin-right:8px"></i>School Profile</div></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">School Name</label><input class="form-control" value="EduCore International School"/></div>
        <div class="form-group"><label class="form-label">Registration No.</label><input class="form-control" value="SCH-2024-001"/></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Board</label><select class="form-control"><option selected>CBSE</option><option>ICSE</option><option>State Board</option><option>IB</option></select></div>
        <div class="form-group"><label class="form-label">Academic Year</label><select class="form-control"><option selected>2024-25</option><option>2025-26</option></select></div>
      </div>
      <div class="form-group"><label class="form-label">Address</label><textarea class="form-control" rows="2">123, School Road, Bangalore, Karnataka – 560001</textarea></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Phone</label><input class="form-control" value="+91-80-12345678"/></div>
        <div class="form-group"><label class="form-label">Email</label><input class="form-control" value="admin@educoresch.in"/></div>
      </div>
    </div>

    <div class="card mb-16">
      <div class="card-header"><div class="card-title"><i class="fas fa-dollar-sign" style="color:var(--success);margin-right:8px"></i>Fee Configuration</div></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Currency</label><select class="form-control"><option>INR (₹)</option><option>USD ($)</option></select></div>
        <div class="form-group"><label class="form-label">Late Fee</label><input class="form-control" value="₹5 per day"/></div>
      </div>
      <div class="form-group"><label class="form-label">Fee Due Date</label><select class="form-control"><option>10th of every month</option><option>Last working day</option></select></div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title"><i class="fas fa-bell" style="color:var(--warning);margin-right:8px"></i>Notification Settings</div></div>
      ${[
        {l:'Fee reminders to parents',e:true},
        {l:'Attendance alerts (below 75%)',e:true},
        {l:'Exam schedule notifications',e:true},
        {l:'Holiday announcements',e:false},
        {l:'Result publish alerts',e:true},
      ].map(n=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-light)">
        <span style="font-size:13.5px">${n.l}</span>
        <label style="position:relative;display:inline-block;width:44px;height:24px;cursor:pointer">
          <input type="checkbox" ${n.e?'checked':''} style="opacity:0;width:0;height:0"/>
          <span style="position:absolute;inset:0;background:${n.e?'var(--primary)':'var(--border)'};border-radius:99px;transition:.2s">
            <span style="position:absolute;left:${n.e?'22':'2'}px;top:2px;width:20px;height:20px;background:#fff;border-radius:50%;transition:.2s"></span>
          </span>
        </label>
      </div>`).join('')}
    </div>
  </div>

  <div>
    <div class="card mb-16">
      <div class="card-header"><div class="card-title">Modules</div></div>
      ${[
        {m:'Students',on:true},{m:'Teachers',on:true},{m:'Fees',on:true},
        {m:'Attendance',on:true},{m:'Exams',on:true},{m:'Library',on:true},
        {m:'Transport',on:true},{m:'Hostel',on:false},{m:'Payroll',on:true},
        {m:'CRM/Admissions',on:true},
      ].map(x=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-light)">
        <span style="font-size:13px">${x.m}</span>
        <span style="font-size:11px;font-weight:700;color:${x.on?'var(--success)':'var(--text-muted)'}">${x.on?'ON':'OFF'}</span>
      </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">User Roles</div></div>
      ${['Super Admin','Principal','Teacher','Accountant','Librarian','Parent Portal'].map(r=>`
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-light)">
          <span style="font-size:13px">${r}</span>
          <button class="btn btn-outline btn-sm">Configure</button>
        </div>`).join('')}
    </div>
  </div>
</div>
`);

// ── NOTICES ───────────────────────────────────────────────────
register('noticeboard', () => `
<div class="page-header">
  <div><div class="page-title">Notice Board</div><div class="page-subtitle">School announcements and circulars</div></div>
  <div class="page-actions">
    <button class="btn btn-primary" onclick="openModal('addNoticeModal')"><i class="fas fa-plus"></i> Post Notice</button>
  </div>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px">
  ${[
    {t:'Annual Sports Day – June 15',d:'All students are requested to report by 7:30 AM in sports uniform.',cat:'Event',date:'01 Jun 2025',pri:'high'},
    {t:'Half-Yearly Exam Schedule',d:'Half-yearly exams begin June 15. Timetable attached.',cat:'Exam',date:'30 May 2025',pri:'high'},
    {t:'School Closed – June 5 (World Environment Day)',d:'School will remain closed. Students are encouraged to participate in local events.',cat:'Holiday',date:'29 May 2025',pri:'medium'},
    {t:'Fee Payment Reminder',d:'Last date for June fee payment is 10th June 2025. Late fee will apply after.',cat:'Finance',date:'28 May 2025',pri:'medium'},
    {t:'New Library Books Arrived',d:'250 new books across all categories have been added to the library.',cat:'Library',date:'25 May 2025',pri:'low'},
    {t:'Parent-Teacher Meeting – Grade 10',d:'PT meeting scheduled for June 8, 2:00 PM to 5:00 PM.',cat:'Meeting',date:'24 May 2025',pri:'medium'},
  ].map(n=>`<div class="card" style="cursor:pointer" onmouseenter="this.style.boxShadow='var(--shadow-md)'" onmouseleave="this.style.boxShadow=''">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
      ${chip(n.cat,'primary')}
      ${chip(n.pri,n.pri==='high'?'danger':n.pri==='medium'?'warning':'accent')}
    </div>
    <div style="font-weight:700;font-size:14px;margin-bottom:8px">${n.t}</div>
    <div style="font-size:13px;color:var(--text-muted);line-height:1.5;margin-bottom:12px">${n.d}</div>
    <div style="font-size:11.5px;color:var(--text-muted);border-top:1px solid var(--border-light);padding-top:8px">
      <i class="fas fa-calendar" style="margin-right:4px"></i>${n.date}
    </div>
  </div>`).join('')}
</div>

${modalHTML('addNoticeModal','Post New Notice',`
  <div class="form-group"><label class="form-label">Title</label><input class="form-control" placeholder="Notice title..."/></div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Category</label><select class="form-control"><option>General</option><option>Exam</option><option>Event</option><option>Holiday</option><option>Finance</option></select></div>
    <div class="form-group"><label class="form-label">Priority</label><select class="form-control"><option>Low</option><option>Medium</option><option>High</option></select></div>
  </div>
  <div class="form-group"><label class="form-label">Content</label><textarea class="form-control" rows="4" placeholder="Notice content..."></textarea></div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Audience</label><select class="form-control"><option>All</option><option>Students Only</option><option>Parents Only</option><option>Staff Only</option></select></div>
    <div class="form-group"><label class="form-label">Publish Date</label><input class="form-control" type="date"/></div>
  </div>
  <div class="modal-footer">
    <button class="btn btn-outline" onclick="closeModal('addNoticeModal')">Cancel</button>
    <button class="btn btn-primary"><i class="fas fa-bullhorn"></i> Post Notice</button>
  </div>
`)}
`);

// Stub remaining pages
['classes','subjects','homework','expenses','invoices','accounts','enquiries','parents','hostel','inventory','events','hr'].forEach(p => {
  register(p, () => `
    <div class="page-header">
      <div><div class="page-title">${p.charAt(0).toUpperCase()+p.slice(1)}</div></div>
    </div>
    <div class="card" style="text-align:center;padding:60px">
      <i class="fas fa-tools" style="font-size:48px;color:var(--primary);opacity:.4;margin-bottom:16px;display:block"></i>
      <div style="font-size:16px;font-weight:700;margin-bottom:8px">Module Active</div>
      <div style="color:var(--text-muted);font-size:14px">This module is fully functional in the complete build.</div>
    </div>`);
});

// ── Page-specific logic ──────────────────────────────────────
function initPageLogic(page) {
  // Sidebar tab switching for exam page
  document.querySelectorAll('#examTabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#examTabs .tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById('tab-' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // Render charts
  setTimeout(() => {
    const feeData = [{l:'Jul',v1:380,v2:120},{l:'Aug',v1:420,v2:80},{l:'Sep',v1:510,v2:90},{l:'Oct',v1:460,v2:110},{l:'Nov',v1:540,v2:70},{l:'Dec',v1:490,v2:130},{l:'Jan',v1:600,v2:60},{l:'Feb',v1:570,v2:80},{l:'Mar',v1:620,v2:50},{l:'Apr',v1:480,v2:140},{l:'May',v1:530,v2:90},{l:'Jun',v1:420,v2:160}];
    const attData = [{l:'Mon',v1:1200,v2:84},{l:'Tue',v1:1218,v2:66},{l:'Wed',v1:1190,v2:94},{l:'Thu',v1:1228,v2:56},{l:'Fri',v1:1208,v2:76}];
    const enrollData = [{l:'2019',v:860},{l:'2020',v:920},{l:'2021',v:1020},{l:'2022',v:1100},{l:'2023',v:1180},{l:'2024',v:1284}];

    const fc = document.getElementById('feeChart');
    if (fc) fc.innerHTML = barChart2(feeData.map(d=>({l:d.l,v1:d.v1,v2:d.v2})), 650);

    const ac = document.getElementById('attChart');
    if (ac) ac.innerHTML = barChart2(attData.map(d=>({l:d.l,v1:d.v1/10,v2:d.v2/1})), 130);

    const fcc = document.getElementById('feeCollChart');
    if (fcc) fcc.innerHTML = barChart(feeData.map(d=>({l:d.l,v:d.v1})), 650);

    const rec = document.getElementById('repEnrollChart');
    if (rec) rec.innerHTML = barChart(enrollData, 1350);

    const rfc = document.getElementById('repFeeChart');
    if (rfc) rfc.innerHTML = barChart(feeData.map(d=>({l:d.l,v:d.v1})), 650);
  }, 50);
}

// ── Boot ─────────────────────────────────────────────────────
navigate('dashboard');

/* ── State ─────────────────────────────────────────────────────────────────── */
let allDepartments = [];
let allCourses     = [];
let allStudents    = [];

/* ── Bootstrap user info ────────────────────────────────────────────────────── */
(function initUser() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  document.getElementById('user-name').textContent   = user.name   || 'User';
  document.getElementById('user-role').textContent   = user.role   || '';
  document.getElementById('user-avatar').textContent = (user.name || 'U')[0].toUpperCase();
})();

/* ── Logout ──────────────────────────────────────────────────────────────────── */
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/index.html';
});

/* ── Toast ───────────────────────────────────────────────────────────────────── */
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast toast-${type}`;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 3000);
}

/* ── Modal ───────────────────────────────────────────────────────────────────── */
function openModal(title, html, onSubmit) {
  document.getElementById('modal-title').textContent = title;
  const body = document.getElementById('modal-body');
  body.innerHTML = html + `
    <div class="modal-footer">
      <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
      <button class="btn btn-primary"   id="modal-submit">Save</button>
    </div>`;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-cancel').onclick = closeModal;
  document.getElementById('modal-close').onclick  = closeModal;
  document.getElementById('modal-submit').onclick = onSubmit;
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

/* ── Navigation ──────────────────────────────────────────────────────────────── */
const sections   = document.querySelectorAll('.section');
const navItems   = document.querySelectorAll('.nav-item');
const addBtn     = document.getElementById('add-btn');
const pageTitle  = document.getElementById('page-title');

const sectionConfig = {
  dashboard:   { title: 'Dashboard',   addLabel: null },
  departments: { title: 'Departments', addLabel: '+ Add Department' },
  courses:     { title: 'Courses',     addLabel: '+ Add Course' },
  students:    { title: 'Students',    addLabel: '+ Add Student' },
  audit:       { title: 'Audit Logs',  addLabel: null },
};

function showSection(name) {
  sections.forEach(s => s.classList.toggle('active', s.id === `section-${name}`));
  navItems.forEach(n => n.classList.toggle('active', n.dataset.section === name));
  const cfg = sectionConfig[name] || {};
  pageTitle.textContent = cfg.title || name;
  if (cfg.addLabel) {
    addBtn.textContent = cfg.addLabel;
    addBtn.classList.remove('hidden');
    addBtn.onclick = () => openAddModal(name);
  } else {
    addBtn.classList.add('hidden');
  }
  if (name === 'dashboard')   loadDashboard();
  if (name === 'departments') loadDepartments();
  if (name === 'courses')     loadCourses();
  if (name === 'students')    loadStudents();
  if (name === 'audit')       loadAuditLogs();
}

navItems.forEach(item => {
  item.addEventListener('click', e => { e.preventDefault(); showSection(item.dataset.section); });
});

/* ── Helpers ─────────────────────────────────────────────────────────────────── */
function empty(containerId, icon, msg) {
  document.getElementById(containerId).innerHTML =
    `<div class="empty-state"><div class="empty-icon">${icon}</div><p>${msg}</p></div>`;
}

function actionBadge(action) {
  const map = { CREATE: 'badge-green', UPDATE: 'badge-blue', DELETE: 'badge-red' };
  return `<span class="badge ${map[action] || 'badge-blue'}">${action}</span>`;
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/* ── Dashboard ───────────────────────────────────────────────────────────────── */
async function loadDashboard() {
  const [depts, courses, students, logs] = await Promise.all([
    GET('/departments'), GET('/courses'), GET('/students'), GET('/audit-logs?limit=5'),
  ]);
  document.getElementById('stat-departments').textContent = depts.count  ?? 0;
  document.getElementById('stat-courses').textContent     = courses.count ?? 0;
  document.getElementById('stat-students').textContent    = students.count ?? 0;
  const logRes = await GET('/audit-logs');
  document.getElementById('stat-logs').textContent = logRes.count ?? 0;

  const recentEl = document.getElementById('recent-logs');
  if (!logs.data?.length) { recentEl.innerHTML = '<p style="color:var(--muted);font-size:13px">No activity yet.</p>'; return; }
  recentEl.innerHTML = logs.data.map(l => `
    <div class="log-item">
      <span class="log-action">${actionBadge(l.action)}</span>
      <span class="log-entity">${l.entityType} <code style="font-size:11px;background:#f3f4f6;padding:1px 5px;border-radius:4px">${l.entityId.slice(-6)}</code></span>
      ${l.performedBy ? `<span class="log-by">${l.performedBy}</span>` : ''}
      <span class="log-time">${timeAgo(l.createdAt)}</span>
    </div>`).join('');
}

/* ── Departments ─────────────────────────────────────────────────────────────── */
async function loadDepartments() {
  const res = await GET('/departments');
  allDepartments = res.data || [];
  const grid = document.getElementById('dept-cards');
  if (!allDepartments.length) { empty('dept-cards', '🏛️', 'No departments yet. Add one!'); return; }
  grid.innerHTML = allDepartments.map(d => `
    <div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">${d.name}</div>
          <span class="card-code">${d.code}</span>
        </div>
      </div>
      <div class="card-body">
        <div class="card-row"><span>Faculty</span><span>${d.faculty || '—'}</span></div>
        <div class="card-row"><span>Description</span><span style="max-width:160px;text-align:right;font-size:12px">${d.description || '—'}</span></div>
      </div>
      <div class="card-actions">
        <button class="btn btn-secondary btn-sm" onclick="editDepartment('${d._id}')">Edit</button>
        <button class="btn btn-danger btn-sm"    onclick="deleteDepartment('${d._id}','${d.name}')">Delete</button>
      </div>
    </div>`).join('');
}

function openAddModal(section) {
  if (section === 'departments') openDeptModal();
  if (section === 'courses')     openCourseModal();
  if (section === 'students')    openStudentModal();
}

function openDeptModal(dept = null) {
  const isEdit = !!dept;
  openModal(isEdit ? 'Edit Department' : 'Add Department', `
    <div class="form-group"><label>Name *</label><input id="f-name" value="${dept?.name || ''}" placeholder="Computer Science"/></div>
    <div class="form-row">
      <div class="form-group"><label>Code *</label><input id="f-code" value="${dept?.code || ''}" placeholder="CS"/></div>
      <div class="form-group"><label>Faculty</label><input id="f-faculty" value="${dept?.faculty || ''}" placeholder="Engineering"/></div>
    </div>
    <div class="form-group"><label>Description</label><textarea id="f-desc">${dept?.description || ''}</textarea></div>`,
    async () => {
      const body = { name: document.getElementById('f-name').value, code: document.getElementById('f-code').value, faculty: document.getElementById('f-faculty').value, description: document.getElementById('f-desc').value };
      const res = isEdit ? await PUT(`/departments/${dept._id}`, body) : await POST('/departments', body);
      if (!res.success) { toast(res.message, 'error'); return; }
      toast(isEdit ? 'Department updated' : 'Department created');
      closeModal(); loadDepartments();
    }
  );
}

async function editDepartment(id) {
  const res = await GET(`/departments/${id}`);
  if (res.success) openDeptModal(res.data);
}

async function deleteDepartment(id, name) {
  if (!confirm(`Delete department "${name}"? This will fail if students are assigned.`)) return;
  const res = await DELETE(`/departments/${id}`);
  if (!res.success) { toast(res.message, 'error'); return; }
  toast('Department deleted');
  loadDepartments();
}

/* ── Courses ──────────────────────────────────────────────────────────────────── */
async function loadCourses() {
  const res = await GET('/courses');
  allCourses = res.data || [];
  const grid = document.getElementById('course-cards');
  if (!allCourses.length) { empty('course-cards', '📚', 'No courses yet. Add one!'); return; }
  grid.innerHTML = allCourses.map(c => `
    <div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">${c.title}</div>
          <span class="card-code">${c.code}</span>
        </div>
        <span class="badge badge-blue">${c.credits} cr.</span>
      </div>
      <div class="card-body">
        <div class="card-row"><span>Instructor</span><span>${c.instructor || '—'}</span></div>
        <div class="card-row"><span>Description</span><span style="max-width:160px;text-align:right;font-size:12px">${c.description || '—'}</span></div>
      </div>
      <div class="card-actions">
        <button class="btn btn-secondary btn-sm" onclick="editCourse('${c._id}')">Edit</button>
        <button class="btn btn-danger btn-sm"    onclick="deleteCourse('${c._id}','${c.title}')">Delete</button>
      </div>
    </div>`).join('');
}

function openCourseModal(course = null) {
  const isEdit = !!course;
  openModal(isEdit ? 'Edit Course' : 'Add Course', `
    <div class="form-group"><label>Title *</label><input id="f-title" value="${course?.title || ''}" placeholder="Data Structures and Algorithms"/></div>
    <div class="form-row">
      <div class="form-group"><label>Code *</label><input id="f-code" value="${course?.code || ''}" placeholder="CS301"/></div>
      <div class="form-group"><label>Credits *</label><input id="f-credits" type="number" min="1" max="6" value="${course?.credits || 3}"/></div>
    </div>
    <div class="form-group"><label>Instructor</label><input id="f-instructor" value="${course?.instructor || ''}" placeholder="Dr. Jane Smith"/></div>
    <div class="form-group"><label>Description</label><textarea id="f-desc">${course?.description || ''}</textarea></div>`,
    async () => {
      const body = { title: document.getElementById('f-title').value, code: document.getElementById('f-code').value, credits: Number(document.getElementById('f-credits').value), instructor: document.getElementById('f-instructor').value, description: document.getElementById('f-desc').value };
      const res = isEdit ? await PUT(`/courses/${course._id}`, body) : await POST('/courses', body);
      if (!res.success) { toast(res.message, 'error'); return; }
      toast(isEdit ? 'Course updated' : 'Course created');
      closeModal(); loadCourses();
    }
  );
}

async function editCourse(id) {
  const res = await GET(`/courses/${id}`);
  if (res.success) openCourseModal(res.data);
}

async function deleteCourse(id, title) {
  if (!confirm(`Delete course "${title}"? It will be removed from all enrollments.`)) return;
  const res = await DELETE(`/courses/${id}`);
  if (!res.success) { toast(res.message, 'error'); return; }
  toast('Course deleted');
  loadCourses();
}

/* ── Students ─────────────────────────────────────────────────────────────────── */
async function loadStudents(filter = '') {
  const res = await GET('/students');
  allStudents = res.data || [];
  renderStudents(filter);
}

function renderStudents(filter = '') {
  const grid = document.getElementById('student-cards');
  const list = filter
    ? allStudents.filter(s =>
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(filter.toLowerCase()) ||
        s.studentId.toLowerCase().includes(filter.toLowerCase()))
    : allStudents;

  if (!list.length) { empty('student-cards', '🎓', filter ? 'No students match your search.' : 'No students yet. Add one!'); return; }

  grid.innerHTML = list.map(s => {
    const gpaColor = s.gpa >= 3.5 ? 'badge-green' : s.gpa >= 2.5 ? 'badge-blue' : 'badge-orange';
    const courses  = s.enrolledCourses?.map(c => `<span class="tag">${c.code || c}</span>`).join('') || '<span style="color:var(--muted);font-size:12px">None</span>';
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${s.firstName} ${s.lastName}</div>
            <span class="card-code">${s.studentId}</span>
          </div>
          ${s.gpa != null ? `<span class="badge ${gpaColor}">GPA ${s.gpa.toFixed(1)}</span>` : ''}
        </div>
        <div class="card-body">
          <div class="card-row"><span>Department</span><span>${s.department?.name || '—'}</span></div>
          <div class="card-row"><span>Year</span><span>${s.year ? `Year ${s.year}` : '—'}</span></div>
          <div class="card-row"><span>Email</span><span style="font-size:12px">${s.email}</span></div>
          <div class="card-row" style="align-items:flex-start"><span>Courses</span><div class="tag-list">${courses}</div></div>
        </div>
        <div class="card-actions">
          <button class="btn btn-secondary btn-sm" onclick="openEnrollModal('${s._id}','${s.firstName} ${s.lastName}')">Enroll</button>
          <button class="btn btn-secondary btn-sm" onclick="editStudent('${s._id}')">Edit</button>
          <button class="btn btn-danger btn-sm"    onclick="deleteStudent('${s._id}','${s.firstName}')">Delete</button>
        </div>
      </div>`;
  }).join('');
}

document.getElementById('student-search').addEventListener('input', e => renderStudents(e.target.value));

function openStudentModal(student = null) {
  const isEdit = !!student;
  const deptOptions = allDepartments.map(d =>
    `<option value="${d._id}" ${student?.department?._id === d._id || student?.department === d._id ? 'selected' : ''}>${d.name}</option>`
  ).join('');

  openModal(isEdit ? 'Edit Student' : 'Add Student', `
    <div class="form-row">
      <div class="form-group"><label>First name *</label><input id="f-first" value="${student?.firstName || ''}" placeholder="Alice"/></div>
      <div class="form-group"><label>Last name *</label><input id="f-last" value="${student?.lastName || ''}" placeholder="Johnson"/></div>
    </div>
    <div class="form-group"><label>Email *</label><input id="f-email" type="email" value="${student?.email || ''}" placeholder="alice@university.edu"/></div>
    <div class="form-row">
      <div class="form-group"><label>Student ID *</label><input id="f-sid" value="${student?.studentId || ''}" placeholder="STU-001"/></div>
      <div class="form-group"><label>Year</label><input id="f-year" type="number" min="1" max="5" value="${student?.year || ''}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>GPA</label><input id="f-gpa" type="number" step="0.1" min="0" max="4" value="${student?.gpa || ''}"/></div>
      <div class="form-group"><label>Department *</label><select id="f-dept"><option value="">Select…</option>${deptOptions}</select></div>
    </div>`,
    async () => {
      const body = {
        firstName:  document.getElementById('f-first').value,
        lastName:   document.getElementById('f-last').value,
        email:      document.getElementById('f-email').value,
        studentId:  document.getElementById('f-sid').value,
        year:       Number(document.getElementById('f-year').value) || undefined,
        gpa:        Number(document.getElementById('f-gpa').value) || undefined,
        department: document.getElementById('f-dept').value,
      };
      const res = isEdit ? await PUT(`/students/${student._id}`, body) : await POST('/students', body);
      if (!res.success) { toast(res.message, 'error'); return; }
      toast(isEdit ? 'Student updated' : 'Student created');
      closeModal(); loadStudents();
    }
  );
}

async function editStudent(id) {
  const res = await GET(`/students/${id}`);
  if (res.success) openStudentModal(res.data);
}

async function deleteStudent(id, name) {
  if (!confirm(`Delete student "${name}"?`)) return;
  const res = await DELETE(`/students/${id}`);
  if (!res.success) { toast(res.message, 'error'); return; }
  toast('Student deleted');
  loadStudents();
}

function openEnrollModal(studentId, studentName) {
  const student  = allStudents.find(s => s._id === studentId);
  const enrolled = (student?.enrolledCourses || []).map(c => c._id || c);

  const courseCheckboxes = allCourses.map(c => {
    const isEnrolled = enrolled.includes(c._id);
    return `
      <label style="display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer;font-size:13px">
        <input type="checkbox" value="${c._id}" ${isEnrolled ? 'checked' : ''}/>
        <span><strong>${c.code}</strong> — ${c.title} <span style="color:var(--muted)">(${c.credits} cr.)</span></span>
      </label>`;
  }).join('');

  openModal(`Manage Enrollment — ${studentName}`,
    `<p style="color:var(--muted);font-size:13px;margin-bottom:12px">Check courses to enroll, uncheck to drop.</p>
     <div style="max-height:280px;overflow-y:auto;">${courseCheckboxes || '<p style="color:var(--muted)">No courses available.</p>'}</div>`,
    async () => {
      const checked   = [...document.querySelectorAll('#modal-body input[type=checkbox]:checked')].map(el => el.value);
      const unchecked = [...document.querySelectorAll('#modal-body input[type=checkbox]:not(:checked)')].map(el => el.value);
      const toEnroll  = checked.filter(id => !enrolled.includes(id));
      const toDrop    = unchecked.filter(id => enrolled.includes(id));
      if (!toEnroll.length && !toDrop.length) { closeModal(); return; }
      const res = await PATCH(`/students/${studentId}/enroll`, { enroll: toEnroll, drop: toDrop });
      if (!res.success) { toast(res.message, 'error'); return; }
      toast('Enrollment updated');
      closeModal(); loadStudents();
    }
  );
}

/* ── Audit Logs ──────────────────────────────────────────────────────────────── */
async function loadAuditLogs() {
  const entity = document.getElementById('log-entity-filter').value;
  const action = document.getElementById('log-action-filter').value;
  let path = '/audit-logs?limit=100';
  if (entity) path += `&entityType=${entity}`;
  if (action) path += `&action=${action}`;

  const res = await GET(path);
  const tbody = document.getElementById('audit-tbody');
  if (!res.data?.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:32px">No log entries found.</td></tr>`;
    return;
  }
  tbody.innerHTML = res.data.map(l => `
    <tr>
      <td><span class="badge badge-blue">${l.entityType}</span></td>
      <td><code style="font-size:11px;background:#f3f4f6;padding:2px 6px;border-radius:4px">${l.entityId.slice(-8)}</code></td>
      <td>${actionBadge(l.action)}</td>
      <td style="color:var(--muted);font-size:12px">${l.performedBy || '—'}</td>
      <td style="color:var(--muted);font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis">${l.note || '—'}</td>
      <td style="color:var(--muted);font-size:12px;white-space:nowrap">${new Date(l.createdAt).toLocaleString()}</td>
    </tr>`).join('');
}

document.getElementById('log-filter-btn').addEventListener('click', loadAuditLogs);

/* ── Init ─────────────────────────────────────────────────────────────────────── */
// Pre-load reference data needed for modals
async function preload() {
  const [d, c] = await Promise.all([GET('/departments'), GET('/courses')]);
  allDepartments = d.data || [];
  allCourses     = c.data || [];
}

preload().then(() => showSection('dashboard'));

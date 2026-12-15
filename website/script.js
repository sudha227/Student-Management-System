const STORAGE_KEY = 'studentHubRecordsV1';
let students = loadStudents();
let toastTimer;

const $ = (id) => document.getElementById(id);
const modal = $('studentModal');
const form = $('studentForm');

function loadStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  render();
}
function gradeFor(marks) {
  if (marks >= 90) return { label: 'Excellent', className: '' };
  if (marks >= 60) return { label: 'Good', className: 'average' };
  return { label: 'Needs focus', className: 'low' };
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function render() {
  const query = $('searchInput').value.trim().toLowerCase();
  const filtered = students.filter(s => `${s.id} ${s.name} ${s.course}`.toLowerCase().includes(query));
  $('totalStudents').textContent = students.length;
  $('averageMarks').innerHTML = `${students.length ? (students.reduce((sum,s) => sum + Number(s.marks), 0) / students.length).toFixed(1) : '0'}<span class="unit">%</span>`;
  $('totalCourses').textContent = new Set(students.map(s => s.course.trim().toLowerCase())).size;
  $('recordCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`;
  $('footerText').textContent = `Showing ${filtered.length} of ${students.length} students`;
  $('emptyState').style.display = filtered.length ? 'none' : 'block';
  $('studentTableBody').innerHTML = filtered.map(s => {
    const grade = gradeFor(Number(s.marks));
    const initial = escapeHTML(s.name.trim().charAt(0).toUpperCase() || '?');
    return `<tr>
      <td><div class="student-cell"><div class="student-avatar">${initial}</div><div><div class="student-name">${escapeHTML(s.name)}</div><div class="student-sub">Student</div></div></div></td>
      <td><span class="id-text">#${escapeHTML(s.id)}</span></td>
      <td>${escapeHTML(s.course)}</td>
      <td><span class="mark-value">${Number(s.marks).toFixed(1)}%</span></td>
      <td><span class="grade ${grade.className}">${grade.label}</span></td>
      <td><div class="actions"><button class="action-btn" data-action="edit" data-id="${escapeHTML(s.id)}" aria-label="Edit ${escapeHTML(s.name)}">Edit</button><button class="action-btn delete" data-action="delete" data-id="${escapeHTML(s.id)}" aria-label="Delete ${escapeHTML(s.name)}">Delete</button></div></td>
    </tr>`;
  }).join('');
}
function openModal(student = null) {
  form.reset();
  $('formError').textContent = '';
  $('editOriginalId').value = student ? student.id : '';
  $('modalTitle').textContent = student ? 'Update student' : 'Add new student';
  $('saveStudentBtn').textContent = student ? 'Update student' : 'Save student';
  if (student) {
    $('studentId').value = student.id;
    $('studentId').disabled = true;
    $('studentName').value = student.name;
    $('studentCourse').value = student.course;
    $('studentMarks').value = student.marks;
  } else {
    $('studentId').disabled = false;
  }
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => $('studentId').focus(), 50);
}
function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  $('studentId').disabled = false;
}
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function handleSubmit(event) {
  event.preventDefault();
  const id = $('studentId').value.trim();
  const name = $('studentName').value.trim();
  const course = $('studentCourse').value.trim();
  const marks = Number($('studentMarks').value);
  const originalId = $('editOriginalId').value;
  const error = $('formError');
  error.textContent = '';
  if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) return error.textContent = 'Student ID must be a positive whole number.';
  if (!name || !course) return error.textContent = 'Please enter both name and course.';
  if (!Number.isFinite(marks) || marks < 0 || marks > 100) return error.textContent = 'Marks must be between 0 and 100.';
  if (!originalId && students.some(s => String(s.id) === id)) return error.textContent = 'This student ID already exists.';
  const record = { id: Number(id), name, course, marks };
  if (originalId) {
    const index = students.findIndex(s => String(s.id) === originalId);
    if (index !== -1) students[index] = record;
  } else {
    students.push(record);
  }
  saveStudents();
  closeModal();
  showToast(originalId ? 'Student details updated.' : 'Student added successfully.');
}

$('addStudentTop').addEventListener('click', () => openModal());
$('emptyAddBtn').addEventListener('click', () => openModal());
$('closeModal').addEventListener('click', closeModal);
$('cancelModal').addEventListener('click', closeModal);
$('searchInput').addEventListener('input', render);
form.addEventListener('submit', handleSubmit);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('show')) closeModal(); });
$('studentTableBody').addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const student = students.find(s => String(s.id) === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === 'edit') openModal(student);
  if (button.dataset.action === 'delete') {
    if (confirm(`Delete the record for ${student.name}?`)) {
      students = students.filter(s => String(s.id) !== button.dataset.id);
      saveStudents();
      showToast('Student record deleted.');
    }
  }
});
$('exportBtn').addEventListener('click', () => {
  if (!students.length) return showToast('There are no student records to export.');
  const rows = [['Student ID','Name','Course','Marks'], ...students.map(s => [s.id,s.name,s.course,s.marks])];
  const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'student-records.csv'; link.click();
  URL.revokeObjectURL(url);
  showToast('Student records exported as CSV.');
});
$('todayDate').textContent = new Intl.DateTimeFormat('en-IN', { day:'numeric', month:'short', year:'numeric' }).format(new Date());
$('year').textContent = new Date().getFullYear();
render();

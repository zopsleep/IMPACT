/* ===================== NAV SCROLL ===================== */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);

  // Active nav highlight
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
});

/* ===================== HAMBURGER ===================== */
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
  });
});

/* ===================== PROGRAM TABS ===================== */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + target).classList.add('active');
  });
});

/* ===================== EDIT MODE ===================== */
const EDIT_PASSWORD = 'impact2026';
const STORAGE_KEY = 'impact_site_content_v1';

let editMode = false;
const editables = document.querySelectorAll('.editable');
const editToggle = document.getElementById('edit-toggle');
const editToolbar = document.getElementById('edit-toolbar');
const authModal = document.getElementById('auth-modal');
const authInput = document.getElementById('auth-input');
const authError = document.getElementById('auth-error');

// Load saved content on page load
function loadSavedContent() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    editables.forEach((el, i) => {
      if (data[i] !== undefined) el.innerHTML = data[i];
    });
  } catch (e) { /* ignore parse errors */ }
}

function saveContent() {
  const data = {};
  editables.forEach((el, i) => { data[i] = el.innerHTML; });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Snapshot of original content for discard
let originalSnapshot = {};
function takeSnapshot() {
  editables.forEach((el, i) => { originalSnapshot[i] = el.innerHTML; });
}

function restoreSnapshot() {
  editables.forEach((el, i) => {
    if (originalSnapshot[i] !== undefined) el.innerHTML = originalSnapshot[i];
  });
}

function enterEditMode() {
  editMode = true;
  document.body.classList.add('editing');
  editables.forEach(el => el.setAttribute('contenteditable', 'true'));
  editToolbar.classList.remove('hidden');
  editToggle.style.background = '#c0392b';
}

function exitEditMode() {
  editMode = false;
  document.body.classList.remove('editing');
  editables.forEach(el => el.setAttribute('contenteditable', 'false'));
  editToolbar.classList.add('hidden');
  editToggle.style.background = '';
}

// Edit FAB click
editToggle.addEventListener('click', () => {
  if (editMode) {
    exitEditMode();
    return;
  }
  // Show auth modal
  authInput.value = '';
  authError.classList.add('hidden');
  authModal.classList.remove('hidden');
  setTimeout(() => authInput.focus(), 50);
});

// Auth modal
document.getElementById('auth-cancel').addEventListener('click', () => {
  authModal.classList.add('hidden');
});

authModal.addEventListener('click', (e) => {
  if (e.target === authModal) authModal.classList.add('hidden');
});

function attemptAuth() {
  if (authInput.value === EDIT_PASSWORD) {
    authModal.classList.add('hidden');
    takeSnapshot();
    enterEditMode();
  } else {
    authError.classList.remove('hidden');
    authInput.value = '';
    authInput.focus();
  }
}

document.getElementById('auth-confirm').addEventListener('click', attemptAuth);
authInput.addEventListener('keydown', e => { if (e.key === 'Enter') attemptAuth(); });

// Save
document.getElementById('save-btn').addEventListener('click', () => {
  saveContent();
  exitEditMode();
  showToast('Changes saved!');
});

// Discard
document.getElementById('discard-btn').addEventListener('click', () => {
  restoreSnapshot();
  exitEditMode();
});

/* ===================== TOAST ===================== */
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = `
    position:fixed;bottom:6rem;left:50%;transform:translateX(-50%);
    background:#1E5C5C;color:white;padding:0.75rem 1.5rem;border-radius:100px;
    font-size:0.875rem;font-weight:600;z-index:9999;
    box-shadow:0 4px 16px rgba(30,92,92,0.4);
    animation:fadeInUp 0.3s ease;
  `;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// Inject keyframe
const style = document.createElement('style');
style.textContent = `@keyframes fadeInUp{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`;
document.head.appendChild(style);

/* ===================== INIT ===================== */
loadSavedContent();

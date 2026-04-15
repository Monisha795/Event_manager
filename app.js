// ==========================================
// EventFlow AI — Main Application
// ==========================================

import { State } from './state.js';
import { Auth } from './auth.js';
import { initChatbot } from './components/chatbot.js';
import { renderDashboard, initDashboardCharts } from './pages/dashboard.js';
import { renderEvents, initEventsPage } from './pages/events.js';
import { renderTimeline, initTimelinePage } from './pages/timeline.js';
import { renderChecklist, initChecklistPage } from './pages/checklist.js';
import { renderBudget, initBudgetPage } from './pages/budget.js';
import { renderThemes, initThemesPage } from './pages/themes.js';
import { renderTasks, initTasksPage } from './pages/tasks.js';

// --- Navigation Config ---
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>' },
  { id: 'events', label: 'My Events', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
  { type: 'section', label: 'Planning Tools' },
  { id: 'timeline', label: 'Timeline Builder', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
  { id: 'checklist', label: 'Checklists', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' },
  { id: 'budget', label: 'Budget Planner', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' },
  { id: 'themes', label: 'Theme Ideas', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="19" cy="15" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="10" cy="18.5" r="2.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>' },
  { type: 'section', label: 'Management' },
  { id: 'tasks', label: 'Task Tracker', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>', badge: () => { const o = State.getOverdueTasks(); return o.length > 0 ? o.length : null; } },
  { type: 'section', label: 'Account' },
  { id: 'logout', label: 'Sign Out', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>', action: () => Auth.logout() },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  events: 'My Events',
  timeline: 'Timeline Builder',
  checklist: 'Checklists',
  budget: 'Budget Planner',
  themes: 'Theme Ideas',
  tasks: 'Task Tracker',
};

// --- State ---
let currentPage = 'dashboard';
let currentParams = null;

// --- Initialize App ---
function init() {
  renderSidebar();
  setupHeader();
  initChatbot();
  setupMenuToggle();

  // Global navigation function
  window.navigate = (page, params) => {
    currentPage = page;
    currentParams = params || null;
    renderPage();
    updateActiveNav();
    updatePageTitle();
    // Close mobile sidebar
    document.getElementById('sidebar')?.classList.remove('open');
  };

  // Initial render
  renderPage();
  updateActiveNav();
  updatePageTitle();

  // Update notification badge
  updateNotifications();

  // Check for reminders every minute
  setInterval(checkReminders, 60000);
}

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = NAV_ITEMS.map(item => {
    if (item.type === 'section') {
      return `<div class="nav-section-title">${item.label}</div>`;
    }
    const badgeValue = item.badge ? item.badge() : null;
    const onClick = item.action ? 'itemAction(event)' : `window.navigate('${item.id}')`;
    return `
      <div class="nav-item" data-page="${item.id}" onclick="${onClick}">
        ${item.icon}
        <span>${item.label}</span>
        ${badgeValue ? `<span class="nav-badge">${badgeValue}</span>` : ''}
      </div>
    `;
  }).join('');
}

function setupHeader() {
  // Current date
  const dateEl = document.getElementById('current-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  // Global search
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      // Simple search: navigate to events page filtered
      // For now just a placeholder
    });
  }
}

function setupMenuToggle() {
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
}

function updateActiveNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === currentPage);
  });
}

function updatePageTitle() {
  const titleEl = document.getElementById('page-title');
  if (titleEl) {
    titleEl.textContent = PAGE_TITLES[currentPage] || 'EventFlow AI';
  }
}

function updateNotifications() {
  const overdue = State.getOverdueTasks();
  const upcoming = State.getUpcomingTasks(1); // due today
  const count = overdue.length + upcoming.length;
  const badge = document.getElementById('notification-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
  // Also update sidebar badge
  renderSidebar();
  updateActiveNav();
}

function checkReminders() {
  const dueSoon = State.getUpcomingTasks(1);
  if (dueSoon.length > 0) {
    updateNotifications();
  }
}

function renderPage() {
  const content = document.getElementById('page-content');
  content.scrollTop = 0;

  switch (currentPage) {
    case 'dashboard':
      content.innerHTML = renderDashboard();
      setTimeout(() => initDashboardCharts(), 50);
      break;
    case 'events':
      content.innerHTML = renderEvents();
      setTimeout(() => initEventsPage(), 50);
      break;
    case 'timeline':
      content.innerHTML = renderTimeline(currentParams);
      setTimeout(() => initTimelinePage(), 50);
      break;
    case 'checklist':
      content.innerHTML = renderChecklist(currentParams);
      setTimeout(() => initChecklistPage(currentParams), 50);
      break;
    case 'budget':
      content.innerHTML = renderBudget(currentParams);
      setTimeout(() => initBudgetPage(currentParams), 50);
      break;
    case 'themes':
      content.innerHTML = renderThemes(currentParams);
      setTimeout(() => initThemesPage(), 50);
      break;
    case 'tasks':
      content.innerHTML = renderTasks();
      setTimeout(() => initTasksPage(), 50);
      break;
    default:
      content.innerHTML = renderDashboard();
      setTimeout(() => initDashboardCharts(), 50);
  }
}

window.itemAction = (e) => {
  const page = e.currentTarget.dataset.page;
  const item = NAV_ITEMS.find(n => n.id === page);
  if (item && item.action) item.action();
};

// --- Start ---
document.addEventListener('DOMContentLoaded', () => {
  if (Auth.isLoggedIn()) {
    init();
  } else {
    Auth.init();
    window.addEventListener('auth-success', () => init());
  }
});

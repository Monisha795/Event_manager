// ==========================================
// EventFlow AI — Task Tracker Page
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, PRIORITIES } from '../data.js';
import { formatDate, escHtml, showToast, showModal, closeModal } from './helpers.js';

export function renderTasks() {
  const state = State.get();
  const tasks = state.tasks;
  const events = state.events;
  const overdue = State.getOverdueTasks();

  const filterTabs = ['All', 'Pending', 'Completed', 'Overdue'];

  // Sort: overdue first, then by deadline
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const aDue = a.deadline ? new Date(a.deadline) : new Date('2099-01-01');
    const bDue = b.deadline ? new Date(b.deadline) : new Date('2099-01-01');
    return aDue - bDue;
  });

  const priorityCounts = {
    high: tasks.filter(t => t.priority === 'high' && !t.completed).length,
    medium: tasks.filter(t => t.priority === 'medium' && !t.completed).length,
    low: tasks.filter(t => t.priority === 'low' && !t.completed).length,
  };

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">⏰ Task Tracker</div>
          <div class="section-desc">Manage tasks with priorities and deadlines</div>
        </div>
        <button class="btn btn-primary" id="btn-add-task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Task
        </button>
      </div>

      <!-- Priority Summary -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:1.5rem">
        <div class="stat-card animate-in animate-in-delay-1">
          <div class="stat-icon purple">📋</div>
          <div class="stat-value">${tasks.length}</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat-card animate-in animate-in-delay-2" style="cursor:pointer" ${overdue.length > 0 ? 'onclick="document.querySelector(\'[data-filter=overdue]\').click()"' : ''}>
          <div class="stat-icon pink">🔴</div>
          <div class="stat-value">${priorityCounts.high}</div>
          <div class="stat-label">High Priority</div>
          ${overdue.length > 0 ? `<div class="stat-change negative">${overdue.length} overdue</div>` : ''}
        </div>
        <div class="stat-card animate-in animate-in-delay-3">
          <div class="stat-icon amber">🟡</div>
          <div class="stat-value">${priorityCounts.medium}</div>
          <div class="stat-label">Medium Priority</div>
        </div>
        <div class="stat-card animate-in animate-in-delay-4">
          <div class="stat-icon green">🟢</div>
          <div class="stat-value">${priorityCounts.low}</div>
          <div class="stat-label">Low Priority</div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
        <div class="tabs" id="task-tabs">
          ${filterTabs.map((tab, i) => `<div class="tab ${i === 0 ? 'active' : ''}" data-filter="${tab.toLowerCase()}">${tab} ${tab === 'Overdue' && overdue.length > 0 ? '<span style="background:var(--danger);color:white;font-size:10px;padding:1px 5px;border-radius:99px;margin-left:4px">' + overdue.length + '</span>' : ''}</div>`).join('')}
        </div>
        <select class="form-select" id="task-event-filter" style="width:auto;min-width:180px">
          <option value="">All Events</option>
          ${events.map(e => `<option value="${e.id}">${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
        </select>
      </div>

      <!-- Task List -->
      <div id="task-list">
        ${sortedTasks.length === 0 ? `
          <div class="card">
            <div class="empty-state">
              <div class="empty-state-icon">📝</div>
              <div class="empty-state-title">No tasks yet</div>
              <div class="empty-state-desc">Add tasks to stay organized and on track!</div>
            </div>
          </div>
        ` : sortedTasks.map((task, i) => {
          const isOverdue = !task.completed && task.deadline && new Date(task.deadline) < new Date(new Date().setHours(0,0,0,0));
          const event = events.find(e => e.id === task.eventId);
          const eventType = event ? EVENT_TYPES[event.type] : null;
          const pr = PRIORITIES[task.priority] || PRIORITIES.medium;

          return `
            <div class="task-item animate-in ${task.completed ? 'completed' : ''}" data-task-id="${task.id}" data-priority="${task.priority}" data-completed="${task.completed}" data-event-id="${task.eventId || ''}" style="animation-delay:${i * 0.03}s;${isOverdue ? 'border-color:rgba(239,68,68,0.3)' : ''}">
              <div class="checklist-checkbox ${task.completed ? 'checked' : ''}" data-toggle-task="${task.id}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div class="task-priority-dot ${task.priority || 'medium'}"></div>
              <div class="task-info">
                <div class="task-name" style="${task.completed ? 'text-decoration:line-through;color:var(--text-muted)' : ''}">${escHtml(task.name)}</div>
                <div class="task-meta">
                  ${task.deadline ? `<span ${isOverdue ? 'style="color:var(--danger)"' : ''}>📅 ${formatDate(task.deadline)} ${isOverdue ? '(Overdue!)' : ''}</span>` : ''}
                  ${event ? `<span>${eventType?.emoji || '🎉'} ${escHtml(event.name)}</span>` : ''}
                </div>
              </div>
              <span class="badge" style="background:${pr.bg};color:${pr.color}">${pr.label}</span>
              <div class="task-actions">
                <button class="btn btn-icon btn-sm btn-secondary" data-edit-task="${task.id}" title="Edit">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn btn-icon btn-sm btn-danger" data-delete-task="${task.id}" title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function initTasksPage() {
  const events = State.get().events;

  // Add task button
  document.getElementById('btn-add-task')?.addEventListener('click', () => {
    showModal(`
      <div class="modal-header">
        <h2 class="modal-title">➕ New Task</h2>
        <button class="btn btn-icon btn-secondary" onclick="document.getElementById('modal-overlay').classList.add('hidden')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <form id="task-form">
        <div class="form-group">
          <label class="form-label">Task Name *</label>
          <input type="text" class="form-input" id="tf-name" placeholder="What needs to be done?" required />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Deadline</label>
            <input type="date" class="form-input" id="tf-deadline" />
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <select class="form-select" id="tf-priority">
              <option value="high">🔴 High</option>
              <option value="medium" selected>🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Linked Event</label>
          <select class="form-select" id="tf-event">
            <option value="">No event</option>
            ${events.map(e => `<option value="${e.id}">${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea class="form-textarea" id="tf-notes" placeholder="Additional details..." rows="2"></textarea>
        </div>
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1rem">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-overlay').classList.add('hidden')">Cancel</button>
          <button type="submit" class="btn btn-primary">Create Task</button>
        </div>
      </form>
    `);

    document.getElementById('task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('tf-name').value.trim();
      if (!name) return;
      State.addTask({
        name,
        deadline: document.getElementById('tf-deadline').value || null,
        priority: document.getElementById('tf-priority').value,
        eventId: document.getElementById('tf-event').value || null,
        notes: document.getElementById('tf-notes').value.trim(),
      });
      closeModal();
      showToast('Task created!', 'success');
      window.navigate('tasks');
    });
  });

  // Toggle task completion
  document.querySelectorAll('[data-toggle-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      State.toggleTask(btn.dataset.toggleTask);
      window.navigate('tasks');
    });
  });

  // Delete task
  document.querySelectorAll('[data-delete-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      State.deleteTask(btn.dataset.deleteTask);
      showToast('Task deleted', 'info');
      window.navigate('tasks');
    });
  });

  // Edit task
  document.querySelectorAll('[data-edit-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      const task = State.get().tasks.find(t => t.id === btn.dataset.editTask);
      if (!task) return;
      showModal(`
        <div class="modal-header">
          <h2 class="modal-title">✏️ Edit Task</h2>
          <button class="btn btn-icon btn-secondary" onclick="document.getElementById('modal-overlay').classList.add('hidden')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <form id="edit-task-form">
          <div class="form-group">
            <label class="form-label">Task Name *</label>
            <input type="text" class="form-input" id="etf-name" value="${escHtml(task.name)}" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Deadline</label>
              <input type="date" class="form-input" id="etf-deadline" value="${task.deadline || ''}" />
            </div>
            <div class="form-group">
              <label class="form-label">Priority</label>
              <select class="form-select" id="etf-priority">
                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>🔴 High</option>
                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>🟡 Medium</option>
                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>🟢 Low</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Linked Event</label>
            <select class="form-select" id="etf-event">
              <option value="">No event</option>
              ${events.map(e => `<option value="${e.id}" ${task.eventId === e.id ? 'selected' : ''}>${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1rem">
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-overlay').classList.add('hidden')">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </form>
      `);

      document.getElementById('edit-task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        State.updateTask(task.id, {
          name: document.getElementById('etf-name').value.trim(),
          deadline: document.getElementById('etf-deadline').value || null,
          priority: document.getElementById('etf-priority').value,
          eventId: document.getElementById('etf-event').value || null,
        });
        closeModal();
        showToast('Task updated!', 'success');
        window.navigate('tasks');
      });
    });
  });

  // Filter tabs
  document.querySelectorAll('#task-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#task-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      filterTasks(tab.dataset.filter, document.getElementById('task-event-filter')?.value || '');
    });
  });

  // Event filter
  document.getElementById('task-event-filter')?.addEventListener('change', (e) => {
    const activeTab = document.querySelector('#task-tabs .tab.active');
    filterTasks(activeTab?.dataset.filter || 'all', e.target.value);
  });
}

function filterTasks(filter, eventId) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  document.querySelectorAll('.task-item').forEach(item => {
    const completed = item.dataset.completed === 'true';
    const taskEventId = item.dataset.eventId;
    const taskId = item.dataset.taskId;
    const task = State.get().tasks.find(t => t.id === taskId);
    const isOverdue = !completed && task?.deadline && new Date(task.deadline) < now;

    let show = true;

    if (filter === 'pending') show = !completed;
    else if (filter === 'completed') show = completed;
    else if (filter === 'overdue') show = isOverdue;

    if (eventId && taskEventId !== eventId) show = false;

    item.style.display = show ? '' : 'none';
  });
}

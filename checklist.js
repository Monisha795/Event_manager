// ==========================================
// EventFlow AI — Checklist Generator Page
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, PRIORITIES } from '../data.js';
import { escHtml, showToast } from './helpers.js';

export function renderChecklist(eventId) {
  const events = State.get().events;
  if (events.length === 0) {
    return `<div class="animate-in"><div class="section-header"><div><div class="section-title">✅ Checklist Generator</div><div class="section-desc">Dynamic checklists by event type</div></div></div><div class="card"><div class="empty-state"><div class="empty-state-icon">✅</div><div class="empty-state-title">No events yet</div><div class="empty-state-desc">Create an event to auto-generate a checklist!</div><button class="btn btn-primary" onclick="window.navigate('events')">+ Create Event</button></div></div></div>`;
  }

  const selectedEvent = eventId ? State.getEvent(eventId) : events[0];
  if (!selectedEvent) return `<div class="card"><div class="empty-state"><div class="empty-state-title">Event not found</div></div></div>`;

  const type = EVENT_TYPES[selectedEvent.type] || { emoji: '🎉', label: 'Event' };
  const checklist = selectedEvent.checklist || [];
  const done = checklist.filter(c => c.completed).length;
  const progress = checklist.length > 0 ? Math.round(done / checklist.length * 100) : 0;

  // Group by category
  const categories = {};
  checklist.forEach(item => {
    const cat = item.category || 'General';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(item);
  });

  const filterTabs = ['All', 'Pending', 'Done'];

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">✅ Checklist Generator</div>
          <div class="section-desc">Auto-generated checklist for ${type.emoji} ${escHtml(selectedEvent.name)}</div>
        </div>
        ${events.length > 1 ? `
          <select class="form-select" id="checklist-event-select" style="width:auto;min-width:200px">
            ${events.map(e => `<option value="${e.id}" ${e.id === selectedEvent.id ? 'selected' : ''}>${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
          </select>
        ` : ''}
      </div>

      <!-- Progress Card -->
      <div class="card" style="margin-bottom:1.5rem;background:var(--accent-gradient-soft)">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem">
          <div>
            <h3 style="font-size:1.1rem;font-weight:700;margin-bottom:0.25rem">${done} of ${checklist.length} tasks completed</h3>
            <p style="color:var(--text-tertiary);font-size:0.8rem">Keep going! You're making great progress.</p>
          </div>
          <div style="font-size:2rem;font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${progress}%</div>
        </div>
        <div class="progress-bar" style="margin-top:1rem;height:10px">
          <div class="progress-fill ${progress >= 80 ? 'green' : progress >= 40 ? '' : 'amber'}" style="width:${progress}%"></div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
        <div class="tabs" id="checklist-tabs">
          ${filterTabs.map((tab, i) => `<div class="tab ${i === 0 ? 'active' : ''}" data-filter="${tab.toLowerCase()}">${tab}</div>`).join('')}
        </div>
        <button class="btn btn-sm btn-primary" id="btn-add-checklist-item">+ Add Item</button>
      </div>

      <!-- Add Item Form (hidden) -->
      <div id="add-checklist-form" class="card" style="display:none;margin-bottom:1rem">
        <div class="form-row">
          <div class="form-group" style="flex:2">
            <label class="form-label">Task</label>
            <input type="text" class="form-input" id="new-cl-text" placeholder="New checklist item..." />
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <input type="text" class="form-input" id="new-cl-cat" placeholder="e.g. Logistics" />
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <select class="form-select" id="new-cl-priority">
              <option value="high">High</option>
              <option value="medium" selected>Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:0.5rem;justify-content:flex-end">
          <button class="btn btn-sm btn-secondary" id="cancel-add-cl">Cancel</button>
          <button class="btn btn-sm btn-primary" id="save-add-cl">Add</button>
        </div>
      </div>

      <!-- Checklist by Category -->
      <div id="checklist-container">
        ${Object.entries(categories).map(([cat, items]) => `
          <div class="card animate-in" style="margin-bottom:1rem" data-category="${escHtml(cat)}">
            <div class="card-header">
              <div class="card-title">${escHtml(cat)}</div>
              <span class="badge badge-primary">${items.filter(i => i.completed).length}/${items.length}</span>
            </div>
            ${items.map(item => {
              const pr = PRIORITIES[item.priority] || PRIORITIES.medium;
              return `
                <div class="checklist-item" data-id="${item.id}" data-completed="${item.completed}">
                  <div class="checklist-checkbox ${item.completed ? 'checked' : ''}" data-event="${selectedEvent.id}" data-item="${item.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <span class="checklist-text ${item.completed ? 'done' : ''}">${escHtml(item.text)}</span>
                  <span class="checklist-priority" style="background:${pr.bg};color:${pr.color}">${pr.label}</span>
                  <button class="btn btn-icon btn-sm" style="color:var(--text-muted)" data-remove-cl="${item.id}" title="Remove">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function initChecklistPage(eventId) {
  const events = State.get().events;
  const selectedEvent = eventId ? State.getEvent(eventId) : events[0];
  if (!selectedEvent) return;

  // Event selector
  const select = document.getElementById('checklist-event-select');
  if (select) {
    select.addEventListener('change', () => window.navigate('checklist', select.value));
  }

  // Toggle checklist items
  document.querySelectorAll('.checklist-checkbox').forEach(cb => {
    cb.addEventListener('click', () => {
      const eid = cb.dataset.event;
      const iid = cb.dataset.item;
      State.toggleChecklistItem(eid, iid);
      window.navigate('checklist', eid);
    });
  });

  // Remove items
  document.querySelectorAll('[data-remove-cl]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      State.removeChecklistItem(selectedEvent.id, btn.dataset.removeCl);
      showToast('Item removed', 'info');
      window.navigate('checklist', selectedEvent.id);
    });
  });

  // Filter tabs
  document.querySelectorAll('#checklist-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#checklist-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      document.querySelectorAll('.checklist-item').forEach(item => {
        const isDone = item.dataset.completed === 'true';
        if (filter === 'all') item.style.display = '';
        else if (filter === 'done') item.style.display = isDone ? '' : 'none';
        else if (filter === 'pending') item.style.display = !isDone ? '' : 'none';
      });
    });
  });

  // Add item
  const addBtn = document.getElementById('btn-add-checklist-item');
  const addForm = document.getElementById('add-checklist-form');
  const cancelAdd = document.getElementById('cancel-add-cl');
  const saveAdd = document.getElementById('save-add-cl');

  if (addBtn) addBtn.addEventListener('click', () => {
    addForm.style.display = 'block';
    document.getElementById('new-cl-text').focus();
  });
  if (cancelAdd) cancelAdd.addEventListener('click', () => addForm.style.display = 'none');
  if (saveAdd) saveAdd.addEventListener('click', () => {
    const text = document.getElementById('new-cl-text').value.trim();
    const category = document.getElementById('new-cl-cat').value.trim() || 'General';
    const priority = document.getElementById('new-cl-priority').value;
    if (!text) { showToast('Enter a task name', 'warning'); return; }
    State.addChecklistItem(selectedEvent.id, { text, category, priority });
    showToast('Item added!', 'success');
    window.navigate('checklist', selectedEvent.id);
  });
}

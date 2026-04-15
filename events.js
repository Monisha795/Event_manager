// ==========================================
// EventFlow AI — Events Page (Create/List)
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, CHECKLIST_TEMPLATES, BUDGET_TEMPLATES, TIMELINE_TEMPLATES } from '../data.js';
import { formatCurrency, formatDate, daysUntil, escHtml, showToast } from './helpers.js';

export function renderEvents() {
  const events = State.get().events;

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">My Events</div>
          <div class="section-desc">Create and manage your events</div>
        </div>
        <button class="btn btn-primary" id="btn-new-event">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Event
        </button>
      </div>

      <!-- Event Creation Form (hidden by default) -->
      <div id="event-form-wrapper" class="card" style="display:none;margin-bottom:1.5rem">
        <div class="card-header">
          <div class="card-title">✨ Create New Event</div>
          <button class="btn btn-sm btn-secondary" id="btn-cancel-event">Cancel</button>
        </div>
        <form id="event-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Event Name *</label>
              <input type="text" class="form-input" id="ef-name" placeholder="My Amazing Event" required />
            </div>
            <div class="form-group">
              <label class="form-label">Event Type *</label>
              <select class="form-select" id="ef-type" required>
                <option value="">Select type...</option>
                ${Object.entries(EVENT_TYPES).map(([key, t]) => `<option value="${key}">${t.emoji} ${t.label}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Event Date *</label>
              <input type="date" class="form-input" id="ef-date" required />
            </div>
            <div class="form-group">
              <label class="form-label">Budget (₹)</label>
              <input type="number" class="form-input" id="ef-budget" placeholder="5000" min="0" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Guest Count</label>
              <input type="number" class="form-input" id="ef-guests" placeholder="50" min="0" />
            </div>
            <div class="form-group">
              <label class="form-label">Venue</label>
              <input type="text" class="form-input" id="ef-venue" placeholder="Event venue name" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-textarea" id="ef-desc" placeholder="Brief description of your event..." rows="3"></textarea>
          </div>
          <div style="display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1rem">
            <button type="submit" class="btn btn-primary btn-lg">
              🚀 Create Event
            </button>
          </div>
        </form>
      </div>

      <!-- Events List -->
      ${events.length === 0 ? `
        <div class="card">
          <div class="empty-state">
            <div class="empty-state-icon">🎪</div>
            <div class="empty-state-title">No events yet</div>
            <div class="empty-state-desc">Click "New Event" to start planning your first event!</div>
            <button class="btn btn-primary" id="btn-new-event-empty">+ Create Your First Event</button>
          </div>
        </div>
      ` : `
        <div class="grid-4">
          ${events.map(event => {
            const type = EVENT_TYPES[event.type] || { emoji: '🎉', label: 'Event', color: '#6366f1' };
            const days = daysUntil(event.date);
            const checkDone = event.checklist?.filter(c => c.completed).length || 0;
            const checkTotal = event.checklist?.length || 0;
            const progress = checkTotal > 0 ? Math.round(checkDone / checkTotal * 100) : 0;
            const isPast = new Date(event.date) < new Date();

            return `
              <div class="event-card animate-in" onclick="window.navigate('timeline', '${event.id}')">
                <div class="event-card-header">
                  <div>
                    <div class="event-card-title">${type.emoji} ${escHtml(event.name)}</div>
                    <div class="event-card-date">${formatDate(event.date)}</div>
                  </div>
                  <span class="badge ${isPast ? 'badge-info' : days <= 7 ? 'badge-danger' : days <= 30 ? 'badge-warning' : 'badge-success'}">
                    ${isPast ? 'Completed' : days === 0 ? 'Today!' : days + 'd left'}
                  </span>
                </div>
                ${event.description ? `<p style="font-size:0.8rem;color:var(--text-tertiary);margin:0.5rem 0;line-height:1.4">${escHtml(event.description).slice(0, 80)}${event.description.length > 80 ? '...' : ''}</p>` : ''}
                <div style="margin-top:0.75rem">
                  <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-tertiary);margin-bottom:0.25rem">
                    <span>Progress</span>
                    <span>${progress}%</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill ${progress >= 80 ? 'green' : progress >= 50 ? '' : 'amber'}" style="width:${progress}%"></div>
                  </div>
                </div>
                <div class="event-card-details">
                  <span class="event-card-detail">👥 ${event.guestCount || 0}</span>
                  <span class="event-card-detail">💰 ${formatCurrency(event.budget)}</span>
                  <span class="event-card-detail">📋 ${checkDone}/${checkTotal}</span>
                </div>
                <div style="margin-top:0.75rem;display:flex;gap:0.5rem;justify-content:flex-end" onclick="event.stopPropagation()">
                  <button class="btn btn-sm btn-danger" onclick="window.deleteEvent('${event.id}')">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

export function initEventsPage() {
  const newBtn = document.getElementById('btn-new-event');
  const newBtnEmpty = document.getElementById('btn-new-event-empty');
  const cancelBtn = document.getElementById('btn-cancel-event');
  const formWrapper = document.getElementById('event-form-wrapper');
  const form = document.getElementById('event-form');

  function showForm() {
    if (formWrapper) {
      formWrapper.style.display = 'block';
      formWrapper.scrollIntoView({ behavior: 'smooth' });
    }
  }

  if (newBtn) newBtn.addEventListener('click', showForm);
  if (newBtnEmpty) newBtnEmpty.addEventListener('click', showForm);
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    formWrapper.style.display = 'none';
  });

  if (form) {
    // Set min date to today
    const dateInput = document.getElementById('ef-date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('ef-name').value.trim();
      const type = document.getElementById('ef-type').value;
      const date = document.getElementById('ef-date').value;
      const budget = parseFloat(document.getElementById('ef-budget').value) || 0;
      const guestCount = parseInt(document.getElementById('ef-guests').value) || 0;
      const venue = document.getElementById('ef-venue').value.trim();
      const description = document.getElementById('ef-desc').value.trim();

      if (!name || !type || !date) {
        showToast('Please fill in all required fields', 'warning');
        return;
      }

      // Generate checklist from template
      const checklist = (CHECKLIST_TEMPLATES[type] || []).map(item => ({ ...item }));

      // Generate budget items from template
      const budgetTemplate = BUDGET_TEMPLATES[type] || {};
      const budgetItems = Object.entries(budgetTemplate).map(([category, percent]) => ({
        category,
        percent,
        estimated: Math.round(budget * percent / 100),
      }));

      // Generate timeline from template
      const timeline = (TIMELINE_TEMPLATES[type] || []).map(item => {
        const eventDate = new Date(date);
        const milestoneDate = new Date(eventDate);
        milestoneDate.setDate(milestoneDate.getDate() - item.daysBefore);
        return {
          ...item,
          date: milestoneDate.toISOString().split('T')[0],
          completed: milestoneDate < new Date(),
        };
      });

      const event = State.addEvent({
        name, type, date, budget, guestCount, venue, description,
        checklist, budgetItems, timeline,
      });

      showToast(`🎉 "${name}" created successfully!`, 'success');
      window.navigate('events');
    });
  }

  // Delete event handler
  window.deleteEvent = (id) => {
    const event = State.getEvent(id);
    if (event && confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      State.deleteEvent(id);
      showToast('Event deleted', 'info');
      window.navigate('events');
    }
  };
}

// ==========================================
// EventFlow AI — Timeline Builder Page
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES } from '../data.js';
import { formatDate, daysUntil, escHtml } from './helpers.js';

export function renderTimeline(eventId) {
  const events = State.get().events;

  if (!eventId && events.length === 0) {
    return `
      <div class="animate-in">
        <div class="section-header">
          <div>
            <div class="section-title">📅 Smart Timeline Builder</div>
            <div class="section-desc">Auto-generated event schedules with phased milestones</div>
          </div>
        </div>
        <div class="card">
          <div class="empty-state">
            <div class="empty-state-icon">📅</div>
            <div class="empty-state-title">No events to build a timeline for</div>
            <div class="empty-state-desc">Create an event first, and we'll auto-generate a detailed timeline!</div>
            <button class="btn btn-primary" onclick="window.navigate('events')">+ Create Event</button>
          </div>
        </div>
      </div>
    `;
  }

  // Event selector
  const selectedEvent = eventId ? State.getEvent(eventId) : events[0];
  if (!selectedEvent) {
    return `<div class="card"><div class="empty-state"><div class="empty-state-title">Event not found</div></div></div>`;
  }

  const type = EVENT_TYPES[selectedEvent.type] || { emoji: '🎉', label: 'Event' };
  const timeline = selectedEvent.timeline || [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Group by phase
  const phases = {};
  timeline.forEach(item => {
    if (!phases[item.phase]) phases[item.phase] = [];
    phases[item.phase].push(item);
  });

  const phaseColors = {
    'Planning': { badge: 'badge-primary', dot: '', icon: '🔵' },
    'Preparation': { badge: 'badge-warning', dot: '', icon: '🟡' },
    'Execution': { badge: 'badge-success', dot: '', icon: '🟢' },
  };

  // Calculate overall progress
  const completed = timeline.filter(t => new Date(t.date) < now).length;
  const progress = timeline.length > 0 ? Math.round(completed / timeline.length * 100) : 0;

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">📅 Smart Timeline</div>
          <div class="section-desc">Auto-generated schedule for your event</div>
        </div>
        ${events.length > 1 ? `
          <select class="form-select" id="timeline-event-select" style="width:auto;min-width:200px">
            ${events.map(e => `<option value="${e.id}" ${e.id === selectedEvent.id ? 'selected' : ''}>${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
          </select>
        ` : ''}
      </div>

      <!-- Event Summary Card -->
      <div class="card" style="margin-bottom:1.5rem;background:var(--accent-gradient-soft)">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem">
          <div>
            <h2 style="font-size:1.25rem;font-weight:700">${type.emoji} ${escHtml(selectedEvent.name)}</h2>
            <p style="color:var(--text-tertiary);font-size:0.875rem;margin-top:0.25rem">
              📅 ${formatDate(selectedEvent.date)} • 👥 ${selectedEvent.guestCount || 0} guests • 📍 ${escHtml(selectedEvent.venue || 'TBD')}
            </p>
          </div>
          <div style="text-align:right">
            <div style="font-size:2rem;font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${daysUntil(selectedEvent.date)}d</div>
            <div style="font-size:0.75rem;color:var(--text-tertiary)">days remaining</div>
          </div>
        </div>
        <div style="margin-top:1rem">
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-secondary);margin-bottom:0.5rem">
            <span>Timeline Progress</span>
            <span>${progress}% complete</span>
          </div>
          <div class="progress-bar" style="height:10px">
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
        </div>
      </div>

      <!-- Timeline Phases -->
      ${Object.entries(phases).map(([phase, items]) => {
        const pc = phaseColors[phase] || { badge: 'badge-info', icon: '⚪' };
        return `
          <div class="card animate-in" style="margin-bottom:1rem">
            <div class="card-header">
              <div style="display:flex;align-items:center;gap:0.75rem">
                <span style="font-size:1.25rem">${pc.icon}</span>
                <div>
                  <div class="card-title">${phase} Phase</div>
                  <div class="card-subtitle">${items.length} milestones</div>
                </div>
              </div>
              <span class="badge ${pc.badge}">${items.filter(i => new Date(i.date) < now).length}/${items.length} done</span>
            </div>
            <div class="timeline">
              ${items.map((item, idx) => {
                const itemDate = new Date(item.date);
                const isPast = itemDate < now;
                const isToday = itemDate.toDateString() === now.toDateString();
                const isNext = !isPast && !isToday && idx === items.findIndex(i => new Date(i.date) >= now);

                return `
                  <div class="timeline-item" style="animation-delay:${idx * 0.05}s">
                    <div class="timeline-dot ${isPast ? 'completed' : isToday || isNext ? 'active' : ''}"></div>
                    <div class="timeline-content" style="${isToday ? 'border-color:var(--warning);box-shadow:var(--shadow-glow)' : ''}">
                      <div class="timeline-date">${formatDate(item.date)} ${isToday ? '— 📍 TODAY' : ''} ${isPast ? '✅' : ''}</div>
                      <div class="timeline-title">${escHtml(item.title)}</div>
                      <div class="timeline-desc">${escHtml(item.desc)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function initTimelinePage() {
  const select = document.getElementById('timeline-event-select');
  if (select) {
    select.addEventListener('change', () => {
      window.navigate('timeline', select.value);
    });
  }
}

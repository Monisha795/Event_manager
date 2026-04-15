// ==========================================
// EventFlow AI — Dashboard Page
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, BUDGET_COLORS } from '../data.js';
import { drawDonutChart, drawBarChart, drawLineChart } from '../components/charts.js';
import { formatCurrency, formatDate, daysUntil } from './helpers.js';

export function renderDashboard() {
  const state = State.get();
  const events = state.events;
  const tasks = state.tasks;
  const upcoming = State.getUpcomingEvents();
  const overdue = State.getOverdueTasks();
  const upcomingTasks = State.getUpcomingTasks(7);
  const totalBudget = State.getTotalBudget();
  const totalSpent = State.getTotalSpent();
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalChecklistItems = events.reduce((s, e) => s + (e.checklist?.length || 0), 0);
  const completedChecklistItems = events.reduce((s, e) => s + (e.checklist?.filter(c => c.completed).length || 0), 0);

  return `
    <div class="animate-in">
      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card animate-in animate-in-delay-1">
          <div class="stat-icon purple">📅</div>
          <div class="stat-value">${events.length}</div>
          <div class="stat-label">Total Events</div>
          ${upcoming.length > 0 ? `<div class="stat-change positive">↑ ${upcoming.length} upcoming</div>` : ''}
        </div>
        <div class="stat-card animate-in animate-in-delay-2">
          <div class="stat-icon green">✅</div>
          <div class="stat-value">${completedTasks}/${tasks.length}</div>
          <div class="stat-label">Tasks Completed</div>
          ${overdue.length > 0 ? `<div class="stat-change negative">⚠ ${overdue.length} overdue</div>` : `<div class="stat-change positive">On track</div>`}
        </div>
        <div class="stat-card animate-in animate-in-delay-3">
          <div class="stat-icon amber">💰</div>
          <div class="stat-value">${formatCurrency(totalBudget)}</div>
          <div class="stat-label">Total Budget</div>
          <div class="stat-change ${totalSpent > totalBudget ? 'negative' : 'positive'}">${totalSpent > 0 ? formatCurrency(totalSpent) + ' spent' : 'No spending yet'}</div>
        </div>
        <div class="stat-card animate-in animate-in-delay-4">
          <div class="stat-icon pink">📋</div>
          <div class="stat-value">${completedChecklistItems}/${totalChecklistItems}</div>
          <div class="stat-label">Checklist Progress</div>
          <div class="stat-change positive">${totalChecklistItems > 0 ? Math.round(completedChecklistItems / totalChecklistItems * 100) : 0}% done</div>
        </div>
      </div>

      <div class="grid-2">
        <!-- Upcoming Events -->
        <div class="card animate-in animate-in-delay-2">
          <div class="card-header">
            <div>
              <div class="card-title">Upcoming Events</div>
              <div class="card-subtitle">${upcoming.length} events ahead</div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="window.navigate('events')">+ New Event</button>
          </div>
          ${upcoming.length === 0 ? `
            <div class="empty-state" style="padding: 2rem">
              <div class="empty-state-icon">📅</div>
              <div class="empty-state-title" style="font-size:1rem">No upcoming events</div>
              <div class="empty-state-desc" style="font-size:0.8rem">Create your first event to get started!</div>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:0.75rem">
              ${upcoming.slice(0, 5).map(event => {
                const type = EVENT_TYPES[event.type] || { emoji: '🎉', label: 'Event' };
                const days = daysUntil(event.date);
                return `
                  <div class="event-card" onclick="window.navigate('timeline', '${event.id}')" style="cursor:pointer">
                    <div class="event-card-header">
                      <div>
                        <div class="event-card-title">${type.emoji} ${escHtml(event.name)}</div>
                        <div class="event-card-date">${formatDate(event.date)}</div>
                      </div>
                      <span class="badge ${days <= 7 ? 'badge-danger' : days <= 30 ? 'badge-warning' : 'badge-primary'}">${days === 0 ? 'Today!' : days + 'd left'}</span>
                    </div>
                    <div class="event-card-details">
                      <span class="event-card-detail">👥 ${event.guestCount || 0} guests</span>
                      <span class="event-card-detail">💰 ${formatCurrency(event.budget)}</span>
                      <span class="event-card-detail">📍 ${escHtml(event.venue || 'TBD')}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <!-- Budget Overview Chart -->
        <div class="card animate-in animate-in-delay-3">
          <div class="card-header">
            <div>
              <div class="card-title">Budget Overview</div>
              <div class="card-subtitle">Allocation across events</div>
            </div>
          </div>
          ${events.length > 0 ? `
            <div class="donut-wrapper">
              <canvas id="dashboard-donut" width="180" height="180"></canvas>
              <div class="donut-legend" id="dashboard-donut-legend"></div>
            </div>
          ` : `
            <div class="empty-state" style="padding:2rem">
              <div class="empty-state-icon">📊</div>
              <div class="empty-state-title" style="font-size:1rem">No budget data</div>
              <div class="empty-state-desc" style="font-size:0.8rem">Create events with budgets to see analytics</div>
            </div>
          `}
        </div>
      </div>

      <!-- Tasks & Activity Row -->
      <div class="grid-2" style="margin-top:1.5rem">
        <!-- Upcoming Tasks -->
        <div class="card animate-in animate-in-delay-3">
          <div class="card-header">
            <div>
              <div class="card-title">⏰ Upcoming Tasks</div>
              <div class="card-subtitle">Next 7 days</div>
            </div>
            <button class="btn btn-sm btn-secondary" onclick="window.navigate('tasks')">View All</button>
          </div>
          ${upcomingTasks.length === 0 && overdue.length === 0 ? `
            <div style="text-align:center;padding:2rem;color:var(--text-tertiary)">
              <div style="font-size:32px;margin-bottom:0.5rem">✨</div>
              <div>All clear! No upcoming tasks.</div>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:0.5rem">
              ${overdue.slice(0, 3).map(task => `
                <div class="task-item" style="border-color:rgba(239,68,68,0.3)">
                  <div class="task-priority-dot high"></div>
                  <div class="task-info">
                    <div class="task-name">${escHtml(task.name)}</div>
                    <div class="task-meta"><span style="color:var(--danger)">⚠ Overdue — ${formatDate(task.deadline)}</span></div>
                  </div>
                  <span class="badge badge-danger">Overdue</span>
                </div>
              `).join('')}
              ${upcomingTasks.slice(0, 4).map(task => `
                <div class="task-item">
                  <div class="task-priority-dot ${task.priority || 'medium'}"></div>
                  <div class="task-info">
                    <div class="task-name">${escHtml(task.name)}</div>
                    <div class="task-meta"><span>📅 ${formatDate(task.deadline)}</span></div>
                  </div>
                  <span class="badge badge-${task.priority === 'high' ? 'danger' : task.priority === 'low' ? 'success' : 'warning'}">${task.priority || 'medium'}</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Task Completion Chart -->
        <div class="card animate-in animate-in-delay-4">
          <div class="card-header">
            <div>
              <div class="card-title">📊 Task Progress</div>
              <div class="card-subtitle">Completion by event</div>
            </div>
          </div>
          ${events.length > 0 ? `
            <canvas id="dashboard-bar-chart"></canvas>
          ` : `
            <div style="text-align:center;padding:2rem;color:var(--text-tertiary)">
              <div style="font-size:32px;margin-bottom:0.5rem">📈</div>
              <div>Create events to see progress charts</div>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

export function initDashboardCharts() {
  const state = State.get();
  const events = state.events;

  // Donut chart — budget by event
  if (events.length > 0 && document.getElementById('dashboard-donut')) {
    const donutData = events.slice(0, 6).map((e, i) => ({
      label: e.name,
      value: e.budget || 0,
      color: BUDGET_COLORS[i % BUDGET_COLORS.length],
    }));

    drawDonutChart('dashboard-donut', donutData, {
      size: 180,
      centerText: formatCurrency(State.getTotalBudget()),
      centerSubText: 'Total Budget',
      centerFontSize: 18,
    });

    // Legend
    const legend = document.getElementById('dashboard-donut-legend');
    if (legend) {
      legend.innerHTML = donutData.map(d => `
        <div class="donut-legend-item">
          <div class="donut-legend-color" style="background:${d.color}"></div>
          <span class="donut-legend-label">${escHtml(d.label)}</span>
          <span class="donut-legend-value">${formatCurrency(d.value)}</span>
        </div>
      `).join('');
    }
  }

  // Bar chart — tasks per event
  if (events.length > 0 && document.getElementById('dashboard-bar-chart')) {
    const barData = events.slice(0, 6).map((e, i) => {
      const total = (e.checklist?.length || 0);
      const done = (e.checklist?.filter(c => c.completed).length || 0);
      return {
        label: e.name.slice(0, 10),
        value1: total,
        value2: done,
        color1: '#6366f1',
        color2: '#10b981',
      };
    });

    drawBarChart('dashboard-bar-chart', barData, { height: 220, grouped: true });
  }
}

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

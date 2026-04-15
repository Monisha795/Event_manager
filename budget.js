// ==========================================
// EventFlow AI — Budget Planner Page
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, BUDGET_COLORS } from '../data.js';
import { drawDonutChart } from '../components/charts.js';
import { formatCurrencyFull, escHtml, showToast } from './helpers.js';

export function renderBudget(eventId) {
  const events = State.get().events;
  if (events.length === 0) {
    return `<div class="animate-in"><div class="section-header"><div><div class="section-title">💰 Budget Planner</div><div class="section-desc">Track estimated vs actual spending</div></div></div><div class="card"><div class="empty-state"><div class="empty-state-icon">💰</div><div class="empty-state-title">No events yet</div><div class="empty-state-desc">Create an event with a budget to start tracking!</div><button class="btn btn-primary" onclick="window.navigate('events')">+ Create Event</button></div></div></div>`;
  }

  const selectedEvent = eventId ? State.getEvent(eventId) : events[0];
  if (!selectedEvent) return `<div class="card"><div class="empty-state"><div class="empty-state-title">Event not found</div></div></div>`;

  const type = EVENT_TYPES[selectedEvent.type] || { emoji: '🎉' };
  const budgetItems = selectedEvent.budgetItems || [];
  const actuals = State.getBudgetActuals(selectedEvent.id);
  const totalBudget = selectedEvent.budget || 0;
  const totalSpent = Object.values(actuals).reduce((s, v) => s + (v || 0), 0);
  const remaining = totalBudget - totalSpent;
  const spentPercent = totalBudget > 0 ? Math.round(totalSpent / totalBudget * 100) : 0;

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">💰 Budget Planner</div>
          <div class="section-desc">Track spending for ${type.emoji} ${escHtml(selectedEvent.name)}</div>
        </div>
        ${events.length > 1 ? `
          <select class="form-select" id="budget-event-select" style="width:auto;min-width:200px">
            ${events.map(e => `<option value="${e.id}" ${e.id === selectedEvent.id ? 'selected' : ''}>${(EVENT_TYPES[e.type]?.emoji || '🎉')} ${escHtml(e.name)}</option>`).join('')}
          </select>
        ` : ''}
      </div>

      <!-- Summary Cards -->
      <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="stat-card animate-in animate-in-delay-1">
          <div class="stat-icon purple">💵</div>
          <div class="stat-value">${formatCurrencyFull(totalBudget)}</div>
          <div class="stat-label">Total Budget</div>
        </div>
        <div class="stat-card animate-in animate-in-delay-2">
          <div class="stat-icon ${spentPercent > 90 ? 'pink' : 'amber'}">🧾</div>
          <div class="stat-value">${formatCurrencyFull(totalSpent)}</div>
          <div class="stat-label">Total Spent</div>
          <div class="stat-change ${spentPercent > 100 ? 'negative' : 'positive'}">${spentPercent}% of budget</div>
        </div>
        <div class="stat-card animate-in animate-in-delay-3">
          <div class="stat-icon ${remaining < 0 ? 'pink' : 'green'}">💎</div>
          <div class="stat-value" style="${remaining < 0 ? 'color:var(--danger)' : ''}">${formatCurrencyFull(remaining)}</div>
          <div class="stat-label">${remaining < 0 ? 'Over Budget' : 'Remaining'}</div>
        </div>
      </div>

      <div class="grid-2">
        <!-- Donut Chart -->
        <div class="card animate-in animate-in-delay-2">
          <div class="card-header">
            <div class="card-title">Budget Allocation</div>
          </div>
          <div class="donut-wrapper">
            <canvas id="budget-donut" width="200" height="200"></canvas>
            <div class="donut-legend" id="budget-donut-legend"></div>
          </div>
        </div>

        <!-- Budget vs Actual Bar -->
        <div class="card animate-in animate-in-delay-3">
          <div class="card-header">
            <div class="card-title">Budget vs Actual</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:1rem">
            ${budgetItems.map((item, i) => {
              const actual = actuals[item.category] || 0;
              const estimated = item.estimated || 0;
              const pct = estimated > 0 ? Math.min(Math.round(actual / estimated * 100), 150) : 0;
              const color = BUDGET_COLORS[i % BUDGET_COLORS.length];
              const isOver = actual > estimated;
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:0.25rem">
                    <span style="color:var(--text-secondary)">${escHtml(item.category)}</span>
                    <span style="color:${isOver ? 'var(--danger)' : 'var(--text-tertiary)'}">${formatCurrencyFull(actual)} / ${formatCurrencyFull(estimated)}</span>
                  </div>
                  <div class="progress-bar" style="height:6px">
                    <div class="progress-fill ${isOver ? 'danger' : ''}" style="width:${Math.min(pct, 100)}%;background:${isOver ? '' : color}"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Detailed Budget Table -->
      <div class="card animate-in" style="margin-top:1.5rem">
        <div class="card-header">
          <div class="card-title">📊 Detailed Breakdown</div>
          <div class="card-subtitle">Click on "Actual" amounts to edit</div>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Allocation</th>
                <th>Estimated</th>
                <th>Actual Spent</th>
                <th>Difference</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${budgetItems.map((item, i) => {
                const actual = actuals[item.category] || 0;
                const diff = item.estimated - actual;
                const isOver = diff < 0;
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:0.5rem">
                        <div style="width:10px;height:10px;border-radius:3px;background:${BUDGET_COLORS[i % BUDGET_COLORS.length]}"></div>
                        <span style="font-weight:600;color:var(--text-primary)">${escHtml(item.category)}</span>
                      </div>
                    </td>
                    <td>${item.percent}%</td>
                    <td style="font-weight:600">${formatCurrencyFull(item.estimated)}</td>
                    <td>
                      <input type="number" class="budget-input-inline budget-actual-input"
                        data-event="${selectedEvent.id}"
                        data-category="${escHtml(item.category)}"
                        value="${actual}" min="0" placeholder="0" />
                    </td>
                    <td style="color:${isOver ? 'var(--danger)' : 'var(--success)'};font-weight:600">
                      ${isOver ? '-' : '+'}${formatCurrencyFull(Math.abs(diff))}
                    </td>
                    <td>
                      <span class="badge ${isOver ? 'badge-danger' : actual === 0 ? 'badge-info' : 'badge-success'}">
                        ${isOver ? 'Over' : actual === 0 ? 'Pending' : 'On Track'}
                      </span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr style="background:var(--bg-glass)">
                <td style="font-weight:700;color:var(--text-primary)">TOTAL</td>
                <td>100%</td>
                <td style="font-weight:700;color:var(--text-primary)">${formatCurrencyFull(totalBudget)}</td>
                <td style="font-weight:700;color:var(--text-primary)">${formatCurrencyFull(totalSpent)}</td>
                <td style="font-weight:700;color:${remaining < 0 ? 'var(--danger)' : 'var(--success)'}">
                  ${remaining < 0 ? '-' : '+'}${formatCurrencyFull(Math.abs(remaining))}
                </td>
                <td><span class="badge ${remaining < 0 ? 'badge-danger' : 'badge-success'}">${remaining < 0 ? 'Over Budget' : 'Within Budget'}</span></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initBudgetPage(eventId) {
  const events = State.get().events;
  const selectedEvent = eventId ? State.getEvent(eventId) : events[0];
  if (!selectedEvent) return;

  // Event selector
  const select = document.getElementById('budget-event-select');
  if (select) {
    select.addEventListener('change', () => window.navigate('budget', select.value));
  }

  // Donut chart
  const budgetItems = selectedEvent.budgetItems || [];
  if (document.getElementById('budget-donut')) {
    const donutData = budgetItems.map((item, i) => ({
      label: item.category,
      value: item.estimated || 0,
      color: BUDGET_COLORS[i % BUDGET_COLORS.length],
    }));
    drawDonutChart('budget-donut', donutData, {
      size: 200,
      centerText: formatCurrencyFull(selectedEvent.budget || 0),
      centerSubText: 'Total Budget',
    });

    const legend = document.getElementById('budget-donut-legend');
    if (legend) {
      legend.innerHTML = donutData.map(d => `
        <div class="donut-legend-item">
          <div class="donut-legend-color" style="background:${d.color}"></div>
          <span class="donut-legend-label">${d.label}</span>
          <span class="donut-legend-value">${formatCurrencyFull(d.value)}</span>
        </div>
      `).join('');
    }
  }

  // Actual spending inputs
  document.querySelectorAll('.budget-actual-input').forEach(input => {
    input.addEventListener('change', () => {
      const eid = input.dataset.event;
      const cat = input.dataset.category;
      const val = parseFloat(input.value) || 0;
      State.updateBudgetActual(eid, cat, val);
      showToast(`Updated ${cat} spending`, 'success');
      // Refresh page to update charts
      setTimeout(() => window.navigate('budget', eid), 300);
    });
  });
}

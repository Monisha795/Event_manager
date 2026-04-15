// ==========================================
// EventFlow AI — Theme & Activity Suggestions
// ==========================================

import { State } from '../state.js';
import { EVENT_TYPES, THEME_SUGGESTIONS } from '../data.js';
import { escHtml, showToast } from './helpers.js';

export function renderThemes(eventId) {
  const events = State.get().events;
  const allTypes = Object.keys(EVENT_TYPES);

  // If event is selected, show themes for that event type
  let selectedType = null;
  let selectedEvent = null;
  if (eventId) {
    selectedEvent = State.getEvent(eventId);
    if (selectedEvent) selectedType = selectedEvent.type;
  }

  return `
    <div class="animate-in">
      <div class="section-header">
        <div>
          <div class="section-title">🎨 Theme & Activity Suggestions</div>
          <div class="section-desc">AI-powered recommendations based on event type, audience, and budget</div>
        </div>
      </div>

      <!-- Type Selector Tabs -->
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:2rem">
        ${allTypes.map(t => {
          const info = EVENT_TYPES[t];
          return `<button class="btn ${selectedType === t ? 'btn-primary' : 'btn-secondary'} btn-sm theme-type-btn" data-type="${t}">
            ${info.emoji} ${info.label}
          </button>`;
        }).join('')}
      </div>

      <!-- Themes Grid -->
      <div id="themes-grid" class="grid-3">
        ${renderThemeCards(selectedType || 'wedding')}
      </div>

      <!-- Activity Suggestions -->
      <div class="card animate-in" style="margin-top:2rem">
        <div class="card-header">
          <div class="card-title">🎯 Recommended Activities</div>
          <div class="card-subtitle">Based on selected theme</div>
        </div>
        <div id="activities-grid" class="grid-4" style="margin-top:1rem">
          ${renderActivityCards(selectedType || 'wedding')}
        </div>
      </div>

      <!-- Smart Recommendations -->
      ${selectedEvent ? `
        <div class="card animate-in" style="margin-top:1.5rem;background:var(--accent-gradient-soft)">
          <div class="card-header">
            <div class="card-title">🤖 AI Personalized Picks</div>
            <div class="card-subtitle">Based on your event: ${escHtml(selectedEvent.name)}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-top:1rem">
            ${getPersonalizedSuggestions(selectedEvent).map(s => `
              <div style="background:var(--bg-card);border:1px solid var(--border-primary);border-radius:var(--radius-md);padding:1rem;text-align:center">
                <div style="font-size:2rem;margin-bottom:0.5rem">${s.emoji}</div>
                <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary)">${s.title}</div>
                <div style="font-size:0.75rem;color:var(--text-tertiary);margin-top:0.25rem">${s.desc}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderThemeCards(type) {
  const themes = THEME_SUGGESTIONS[type] || THEME_SUGGESTIONS.wedding;
  return themes.map((theme, i) => `
    <div class="theme-card animate-in" style="animation-delay:${i * 0.06}s">
      <div class="theme-card-visual" style="background:linear-gradient(135deg, ${theme.colors[0]}, ${theme.colors[1]}, ${theme.colors[2] || theme.colors[0]})">
        <span style="font-size:3rem;z-index:1;position:relative">${theme.emoji}</span>
      </div>
      <div class="theme-card-body">
        <div class="theme-card-title">${theme.name}</div>
        <div class="theme-card-desc">${theme.desc}</div>
        <div class="theme-card-tags">
          ${theme.activities.map(a => `<span class="badge badge-primary">${a}</span>`).join('')}
        </div>
        <div style="display:flex;gap:0.35rem;margin-top:0.75rem">
          ${theme.colors.map(c => `<div style="width:20px;height:20px;border-radius:4px;background:${c};border:1px solid var(--border-secondary)"></div>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

function renderActivityCards(type) {
  const themes = THEME_SUGGESTIONS[type] || THEME_SUGGESTIONS.wedding;
  const activities = [];
  const seen = new Set();
  themes.forEach(t => {
    t.activities.forEach(a => {
      if (!seen.has(a)) {
        seen.add(a);
        activities.push({ name: a, theme: t.name, emoji: t.emoji });
      }
    });
  });

  const activityEmojis = ['🎮', '🎲', '🎤', '🎸', '🎨', '📸', '🍹', '💃', '🧩', '🏆', '🎯', '🌟', '🎪', '🎭', '🎬', '🎵', '🍕', '🧘', '🔬', '🌿'];

  return activities.slice(0, 12).map((a, i) => `
    <div style="background:var(--bg-card);border:1px solid var(--border-primary);border-radius:var(--radius-md);padding:1rem;text-align:center;transition:all var(--transition-base);cursor:pointer" onmouseover="this.style.borderColor='var(--accent-primary)';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='var(--border-primary)';this.style.transform=''">
      <div style="font-size:1.5rem;margin-bottom:0.5rem">${activityEmojis[i % activityEmojis.length]}</div>
      <div style="font-weight:600;font-size:0.8rem;color:var(--text-primary)">${a.name}</div>
      <div style="font-size:0.7rem;color:var(--text-muted);margin-top:0.25rem">from ${a.theme}</div>
    </div>
  `).join('');
}

function getPersonalizedSuggestions(event) {
  const suggestions = [];
  const budget = event.budget || 0;
  const guests = event.guestCount || 0;

  if (budget > 10000) {
    suggestions.push({ emoji: '🥂', title: 'Premium Catering', desc: 'Full-service plated dinner' });
    suggestions.push({ emoji: '🎵', title: 'Live Band', desc: 'Professional musicians' });
  } else if (budget > 3000) {
    suggestions.push({ emoji: '🍽️', title: 'Buffet Style', desc: 'Great variety, cost-effective' });
    suggestions.push({ emoji: '🎧', title: 'Professional DJ', desc: 'Keep the energy high' });
  } else {
    suggestions.push({ emoji: '🌮', title: 'Food Stations', desc: 'Fun & interactive dining' });
    suggestions.push({ emoji: '📱', title: 'Custom Playlist', desc: 'Curated music selection' });
  }

  if (guests > 100) {
    suggestions.push({ emoji: '🏟️', title: 'Large Venue', desc: 'Halls or outdoor spaces' });
    suggestions.push({ emoji: '📋', title: 'Event Staff', desc: 'Hire coordinators' });
  } else if (guests > 30) {
    suggestions.push({ emoji: '🏨', title: 'Mid-Size Venue', desc: 'Restaurant or banquet room' });
  } else {
    suggestions.push({ emoji: '🏠', title: 'Intimate Setting', desc: 'Home or small venue' });
  }

  suggestions.push({ emoji: '📸', title: 'Photo Booth', desc: 'Fun memories for guests' });
  suggestions.push({ emoji: '🎁', title: 'Party Favors', desc: 'Memorable takeaways' });

  return suggestions.slice(0, 6);
}

export function initThemesPage() {
  document.querySelectorAll('.theme-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      document.querySelectorAll('.theme-type-btn').forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-secondary');
      });
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');

      document.getElementById('themes-grid').innerHTML = renderThemeCards(type);
      document.getElementById('activities-grid').innerHTML = renderActivityCards(type);
    });
  });
}

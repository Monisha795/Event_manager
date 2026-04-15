// ==========================================
// EventFlow AI — State Management
// ==========================================

const STORAGE_KEY = 'eventflow_data';

function getDefaultState() {
  return {
    events: [],
    tasks: [],
    budgetActuals: {},
    settings: {
      theme: 'dark',
    },
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...getDefaultState(), ...parsed };
    }
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
  return getDefaultState();
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

// --- Singleton State ---
let _state = loadState();
let _listeners = [];

export const State = {
  get() {
    return _state;
  },

  set(updates) {
    _state = { ..._state, ...updates };
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  subscribe(fn) {
    _listeners.push(fn);
    return () => {
      _listeners = _listeners.filter(l => l !== fn);
    };
  },

  // --- Event CRUD ---
  addEvent(event) {
    event.id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
    event.createdAt = new Date().toISOString();
    event.checklist = (event.checklist || []).map(item => ({
      ...item,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      completed: false,
    }));
    _state.events = [..._state.events, event];
    // Initialize budget actuals
    if (event.budgetItems) {
      _state.budgetActuals[event.id] = {};
      event.budgetItems.forEach(item => {
        _state.budgetActuals[event.id][item.category] = 0;
      });
    }
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
    return event;
  },

  updateEvent(id, updates) {
    _state.events = _state.events.map(e =>
      e.id === id ? { ...e, ...updates } : e
    );
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  deleteEvent(id) {
    _state.events = _state.events.filter(e => e.id !== id);
    delete _state.budgetActuals[id];
    // Remove related tasks
    _state.tasks = _state.tasks.filter(t => t.eventId !== id);
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  getEvent(id) {
    return _state.events.find(e => e.id === id);
  },

  // --- Checklist ---
  toggleChecklistItem(eventId, itemId) {
    _state.events = _state.events.map(e => {
      if (e.id === eventId) {
        e.checklist = e.checklist.map(item =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
      }
      return e;
    });
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  addChecklistItem(eventId, item) {
    _state.events = _state.events.map(e => {
      if (e.id === eventId) {
        e.checklist = [...(e.checklist || []), {
          ...item,
          id: Date.now().toString(36) + Math.random().toString(36).slice(2),
          completed: false,
        }];
      }
      return e;
    });
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  removeChecklistItem(eventId, itemId) {
    _state.events = _state.events.map(e => {
      if (e.id === eventId) {
        e.checklist = e.checklist.filter(item => item.id !== itemId);
      }
      return e;
    });
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  // --- Budget ---
  updateBudgetActual(eventId, category, amount) {
    if (!_state.budgetActuals[eventId]) {
      _state.budgetActuals[eventId] = {};
    }
    _state.budgetActuals[eventId][category] = parseFloat(amount) || 0;
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  getBudgetActuals(eventId) {
    return _state.budgetActuals[eventId] || {};
  },

  // --- Tasks ---
  addTask(task) {
    task.id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    task.createdAt = new Date().toISOString();
    task.completed = false;
    _state.tasks = [..._state.tasks, task];
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
    return task;
  },

  updateTask(id, updates) {
    _state.tasks = _state.tasks.map(t =>
      t.id === id ? { ...t, ...updates } : t
    );
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  toggleTask(id) {
    _state.tasks = _state.tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  deleteTask(id) {
    _state.tasks = _state.tasks.filter(t => t.id !== id);
    saveState(_state);
    _listeners.forEach(fn => fn(_state));
  },

  getTasksForEvent(eventId) {
    return _state.tasks.filter(t => t.eventId === eventId);
  },

  // --- Analytics helpers ---
  getTotalBudget() {
    return _state.events.reduce((sum, e) => sum + (e.budget || 0), 0);
  },

  getTotalSpent() {
    let total = 0;
    for (const eventId in _state.budgetActuals) {
      const actuals = _state.budgetActuals[eventId];
      for (const cat in actuals) {
        total += actuals[cat] || 0;
      }
    }
    return total;
  },

  getUpcomingEvents() {
    const now = new Date();
    return _state.events
      .filter(e => new Date(e.date) >= now)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  },

  getOverdueTasks() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return _state.tasks.filter(t =>
      !t.completed && t.deadline && new Date(t.deadline) < now
    );
  },

  getUpcomingTasks(days = 7) {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return _state.tasks.filter(t =>
      !t.completed && t.deadline &&
      new Date(t.deadline) >= now && new Date(t.deadline) <= future
    ).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  },
};

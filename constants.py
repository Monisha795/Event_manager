# EventFlow AI — Constants & Templates

# --- Luxury Gold & Black Theme ---
PRIMARY_BLACK = "#000000"
ACCENT_GOLD = "#D4AF37"
GOLD_GLOW = "#FFD700"
DARK_GLASS = "rgba(15, 15, 15, 0.85)"
BORDER_GOLD = "rgba(212, 175, 55, 0.4)"

EVENT_TYPES = {
    "wedding": {"label": "Wedding", "emoji": "💍", "color": ACCENT_GOLD},
    "birthday": {"label": "Birthday Party", "emoji": "🎂", "color": "#FFD700"},
    "corporate": {"label": "Corporate Event", "emoji": "🏢", "color": "#C5A028"},
    "conference": {"label": "Conference", "emoji": "📣", "color": "#B8860B"},
    "concert": {"label": "Concert", "emoji": "🎸", "color": "#daa520"},
    "other": {"label": "Other", "emoji": "🎉", "color": ACCENT_GOLD},
}

BUDGET_COLORS = [
    '#D4AF37', '#FFD700', '#C5A028', '#B8860B',
    '#daa520', '#CFB53B', '#E6BE8A', '#8C7853', '#A67C00'
]

PRIORITIES = {
    "high": {"label": "High", "color": "#ff4444"},  # Keep red for danger, but maybe tinted gold?
    "medium": {"label": "Medium", "color": "#D4AF37"},
    "low": {"label": "Low", "color": "#8C7853"},
}

DEFAULT_BUDGET_CATEGORIES = [
    "Venue & Catering",
    "Decor & Theme",
    "Marketing & PR",
    "Logistics & Transport",
    "Audio/Visual",
    "Gifts & Favors",
    "Miscellaneous"
]

THEME_IDEAS = {
    "wedding": [
        {"name": "Gilded Romance", "emoji": "🕯️", "desc": "Gold leaf accents, black velvet, and candlelight."},
        {"name": "Midnight Stars", "emoji": "✨", "desc": "Deep black drapes with shimmering gold lights."},
        {"name": "Royal Gala", "emoji": "👑", "desc": "Ornate gold frames, crystal, and black tie attire."}
    ],
    "birthday": [
        {"name": "Studio 54", "emoji": "🕺", "desc": "Disco gold, black glitter, and high energy."},
        {"name": "Gold Rush", "emoji": "💰", "desc": "Western themed with a luxury gold twist."},
        {"name": "Obsidian Night", "emoji": "🌑", "desc": "Strictly black decor with bold gold splashes."}
    ],
    "corporate": [
        {"name": "Executive Luxe", "emoji": "👔", "desc": "Matte black furniture with polished gold details."},
        {"name": "Award Night", "emoji": "🏆", "desc": "Red carpet (black version), gold trophies, spotlights."},
        {"name": "Golden Innovation", "emoji": "💡", "desc": "Tech-forward minimalist black with gold circuits."}
    ]
}

TIMELINE_PHASES = {
    "Planning": "⚜️",
    "Preparation": "🎗️",
    "Execution": "⚡"
}

DEFAULT_TIMELINE_TEMPLATE = [
    {"title": "Vision Alignment", "phase": "Planning", "daysBefore": 180, "desc": "Define luxury goals and budget."},
    {"title": "VIP Venue Selection", "phase": "Planning", "daysBefore": 150, "desc": "Lock in high-end location."},
    {"title": "Gold-Tier Vendor Selection", "phase": "Preparation", "daysBefore": 120, "desc": "Catering and decor partners."},
    {"title": "Invites & RSVP Tracking", "phase": "Preparation", "daysBefore": 90, "desc": "Digital gold-foil invites sent."},
    {"title": "Final Production Meeting", "phase": "Execution", "daysBefore": 14, "desc": "Ensure all details shine."},
    {"title": "Event Commencement", "phase": "Execution", "daysBefore": 0, "desc": "The golden moment arrives!"}
]

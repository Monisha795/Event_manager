import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
load_dotenv()
groq_api_key=os.getenv("GROQ_API_KEY") or st.secrets.get("GROQ_API_KEY")

from logic.state_manager import StateManager
from logic.ai_agent import AIAgent
from logic.constants import *


# --- Setup ---
load_dotenv()
st.set_page_config(
    page_title="EventFlow AI — Luxury Planner",
    page_icon="⚜️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- Premium Luxury Styling ---
st.markdown(f"""
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;800&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<style>
    /* Global Styles */
    .stApp {{
        background-color: {PRIMARY_BLACK};
        color: #ffffff;
        font-family: 'Montserrat', sans-serif;
    }}
    
    [data-testid="stHeader"] {{
        background: rgba(0,0,0,0);
    }}
    
    /* Typography */
    h1, h2, h3 {{
        font-family: 'Playfair Display', serif !important;
        color: {ACCENT_GOLD} !important;
        font-weight: 700 !important;
    }}
    
    /* Glassmorphism Cards */
    .glass-card {{
        background: {DARK_GLASS};
        border: 1px solid {BORDER_GOLD};
        border-radius: 15px;
        padding: 1.5rem;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        backdrop-filter: blur(10px);
        margin-bottom: 20px;
    }}
    
    /* Custom Stat Cards */
    .stat-container {{
        display: flex;
        justify-content: space-around;
        gap: 20px;
        margin-bottom: 30px;
    }}
    .stat-card {{
        background: linear-gradient(145deg, #111111, #000000);
        border: 1px solid {BORDER_GOLD};
        border-radius: 12px;
        padding: 20px;
        text-align: center;
        flex: 1;
        transition: transform 0.3s ease, border-color 0.3s ease;
    }}
    .stat-card:hover {{
        transform: translateY(-5px);
        border-color: {ACCENT_GOLD};
        box-shadow: 0 0 15px rgba(212, 175, 55, 0.2);
    }}
    .stat-value {{
        font-size: 2rem;
        font-weight: 800;
        color: {ACCENT_GOLD};
        margin-bottom: 5px;
    }}
    .stat-label {{
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 2px;
        color: #888;
    }}

    /* Sidebar Styling */
    section[data-testid="stSidebar"] {{
        background-color: #050505 !important;
        border-right: 1px solid {BORDER_GOLD};
    }}
    .stButton>button {{
        background-color: transparent !important;
        color: white !important;
        border: 1px solid {BORDER_GOLD} !important;
        transition: all 0.3s !important;
        font-weight: 600 !important;
        text-transform: uppercase;
        letter-spacing: 1px;
    }}
    .stButton>button:hover {{
        background-color: {ACCENT_GOLD} !important;
        color: black !important;
    }}
    
    /* Shimmer Animation */
    @keyframes shimmer {{
        0% {{ background-position: -200% 0; }}
        100% {{ background-position: 200% 0; }}
    }}
    .shimmer-text {{
        background: linear-gradient(90deg, #8C7853, {ACCENT_GOLD}, #E6BE8A, #8C7853);
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: shimmer 5s linear infinite;
    }}

    /* Plotly overides */
    .js-plotly-plot {{
        background-color: transparent !important;
    }}

    /* Timeline Styling */
    .timeline-item {{
        border-left: 2px solid {BORDER_GOLD};
        padding-left: 20px;
        padding-bottom: 20px;
        position: relative;
    }}
    .timeline-dot {{
        position: absolute;
        left: -8px;
        top: 0;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: {ACCENT_GOLD};
        box-shadow: 0 0 10px {ACCENT_GOLD};
    }}
</style>
""", unsafe_allow_html=True)

# --- Helper: Render Stat Card ---
def render_stat_card(label, value, delta=None):
    delta_html = f"<div style='color:#daa520; font-size:0.8rem'>{delta}</div>" if delta else ""
    st.markdown(f"""
    <div class="stat-card">
        <div class="stat-value">{value}</div>
        <div class="stat-label">{label}</div>
        {delta_html}
    </div>
    """, unsafe_allow_html=True)

# --- Initialize Session State ---
if "state_manager" not in st.session_state:
    st.session_state.state_manager = StateManager()

if "ai_agent" not in st.session_state:
    st.session_state.ai_agent = AIAgent()

if "current_page" not in st.session_state:
    st.session_state.current_page = "Dashboard"

state = st.session_state.state_manager

# --- Navigation ---
with st.sidebar:
    st.markdown(f"<h1 class='shimmer-text' style='text-align:center'>🔱 EventFlow</h1>", unsafe_allow_html=True)
    st.markdown("<p style='text-align:center; color:#888; font-size:0.7rem; letter-spacing:3px'>LUXURY EDITION</p>", unsafe_allow_html=True)
    st.markdown("---")
    
    pages = ["Dashboard", "Events", "Timeline", "Tasks", "Budget", "Themes", "AI Assistant"]
    for page in pages:
        if st.button(page, key=f"nav_{page}", use_container_width=True):
            st.session_state.current_page = page
            st.rerun()
    
    st.markdown("---")
    st.markdown(f"<div style='text-align:center; color:{ACCENT_GOLD}; font-size:0.6rem'>© 2024 GOLD STANDARD</div>", unsafe_allow_html=True)

# --- Page: Dashboard ---
def render_dashboard():
    st.markdown("<h1 class='shimmer-text'>Executive Dashboard</h1>", unsafe_allow_html=True)
    events = state.get_events()
    tasks = state.get_tasks()
    
    # Stats row
    total_budget = sum(e.get("budget", 0) for e in events)
    total_spent = sum(sum(acts.values()) for acts in state.data["budgetActuals"].values())
    completed_tasks = len([t for t in tasks if t.get("completed")])
    total_tasks = len(tasks)
    
    c1, c2, c3, c4 = st.columns(4)
    with c1: render_stat_card("Active Events", len(events))
    with c2: render_stat_card("Milestones Reached", f"{completed_tasks}/{total_tasks}")
    with c3: render_stat_card("Global Budget", f"₹{total_budget:,.0f}")
    with c4: render_stat_card("Actual Spending", f"₹{total_spent:,.0f}", f"₹{total_budget - total_spent:,.0f} Margin" if total_budget > 0 else "")
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    # Charts Row
    if events:
        c1, c2 = st.columns(2)
        with c1:
            st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
            st.subheader("⚜️ Wealth Distribution")
            df_budget = pd.DataFrame([{"Event": e["name"], "Budget": e.get("budget", 0)} for e in events])
            fig = px.pie(df_budget, values="Budget", names="Event", hole=0.6)
            fig.update_traces(marker=dict(colors=BUDGET_COLORS))
            fig.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', 
                             font_color=ACCENT_GOLD, showlegend=True, margin=dict(t=0, b=0, l=0, r=0), height=300)
            st.plotly_chart(fig, use_container_width=True)
            st.markdown("</div>", unsafe_allow_html=True)

        with c2:
            st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
            st.subheader("⚜️ Execution Progress")
            progress_data = []
            for e in events:
                e_tasks = state.get_tasks(e["id"])
                total = len(e_tasks)
                done = len([t for t in e_tasks if t.get("completed")])
                progress_data.append({"Event": e["name"], "Total": total, "Completed": done})
            
            df_progress = pd.DataFrame(progress_data)
            fig = px.bar(df_progress, x="Event", y=["Total", "Completed"], barmode="group",
                         color_discrete_map={"Total": "#333333", "Completed": ACCENT_GOLD})
            fig.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', 
                             font_color=ACCENT_GOLD, margin=dict(t=20, b=0, l=0, r=0), height=300, legend_title="")
            st.plotly_chart(fig, use_container_width=True)
            st.markdown("</div>", unsafe_allow_html=True)
    else:
        st.markdown(f"<div class='glass-card' style='text-align:center'>Awaiting your first executive event...</div>", unsafe_allow_html=True)

# --- Page: Events ---
def render_events():
    st.markdown("<h1 class='shimmer-text'>Event Portfolio</h1>", unsafe_allow_html=True)
    events = state.get_events()
    
    with st.expander("✨ COMMISSION NEW EVENT", expanded=not events):
        with st.form("new_event_form", clear_on_submit=True):
            name = st.text_input("Project Name*", placeholder="Luxury Gala")
            e_type = st.selectbox("Category*", options=list(EVENT_TYPES.keys()), 
                                format_func=lambda x: f"{EVENT_TYPES[x]['emoji']} {EVENT_TYPES[x]['label']}")
            date = st.date_input("Scheduled Date*")
            budget = st.number_input("Capital Allocation (₹)", min_value=0, value=50000, step=5000)
            guests = st.number_input("Headcount", min_value=0, value=100)
            venue = st.text_input("Establishment", placeholder="The Ritz")
            desc = st.text_area("Detailed Brief")
            
            if st.form_submit_button("🔱 CREATE EVENT", use_container_width=True):
                if name:
                    state.add_event({
                        "name": name, "type": e_type, "date": date.isoformat(),
                        "budget": budget, "guestCount": guests, "venue": venue, "description": desc
                    })
                    st.success("Portfolio updated.")
                    st.rerun()

    if events:
        for e in events:
            st.markdown(f"""
            <div class="glass-card">
                <div style="display:flex; justify-content:space-between; align-items:center">
                    <div>
                        <h3 style="margin:0">{EVENT_TYPES.get(e['type'])['emoji']} {e['name']}</h3>
                        <p style="color:#888; margin:0; font-size:0.8rem">
                            📅 {e['date']} | 📍 {e['venue'] or 'Private Locale'} | ⚜️ {e['budget']:,.0f}
                        </p>
                    </div>
                </div>
            </div>
            """, unsafe_allow_html=True)
            if st.button("DISMISS PROJECT", key=f"del_{e['id']}"):
                state.delete_event(e['id'])
                st.rerun()

# --- Page: Timeline ---
def render_timeline():
    st.markdown("<h1 class='shimmer-text'>Phased Schedule</h1>", unsafe_allow_html=True)
    events = state.get_events()
    if not events: return
    
    eid = st.selectbox("Current Focus", options=[e['id'] for e in events],
                       format_func=lambda x: next(e['name'] for e in events if e['id']==x))
    event = next(e for e in events if e['id'] == eid)
    edate = datetime.fromisoformat(event['date'])
    
    for m in DEFAULT_TIMELINE_TEMPLATE:
        mdate = (edate - timedelta(days=m['daysBefore'])).strftime("%b %d, %Y")
        st.markdown(f"""
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div style="font-size:0.75rem; color:{ACCENT_GOLD}">{mdate} ({m['daysBefore']}d Before) • {m['phase']}</div>
            <div style="font-weight:600; font-size:1.1rem; color:white">{m['title']}</div>
            <p style="font-size:0.85rem; color:#888">{m['desc']}</p>
        </div>
        """, unsafe_allow_html=True)

# --- Page: Tasks ---
def render_tasks():
    st.markdown("<h1 class='shimmer-text'>Task Directory</h1>", unsafe_allow_html=True)
    events = state.get_events()
    tasks = state.get_tasks()
    if not events: return

    col_a, col_b = st.columns([1, 2])
    with col_a:
        st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
        st.subheader("⚜️ Assign Milestone")
        with st.form("new_task_form", clear_on_submit=True):
            tname = st.text_input("Task Label*")
            teid = st.selectbox("Event", options=[e['id'] for e in events],
                                format_func=lambda x: next(e['name'] for e in events if e['id']==x))
            tpri = st.selectbox("Priority", options=["high", "medium", "low"])
            tdel = st.date_input("Deadline")
            if st.form_submit_button("ADD TASK", use_container_width=True):
                if tname:
                    state.add_task({"name": tname, "eventId": teid, "priority": tpri, "deadline": tdel.isoformat()})
                    st.rerun()
        st.markdown("</div>", unsafe_allow_html=True)
    
    with col_b:
        if tasks:
            for t in tasks:
                ename = next((e['name'] for e in events if e['id']==t.get('eventId')), "Unknown")
                pcolor = PRIORITIES.get(t['priority'], PRIORITIES['medium'])['color']
                st.markdown(f"""
                <div class="glass-card" style="padding:15px; margin-bottom:10px; border-left: 3px solid {pcolor}">
                    <div style="display:flex; justify-content:space-between">
                        <div>
                            <div style="font-weight:600">{t['name']}</div>
                            <div style="font-size:0.7rem; color:#888">{ename} | 📅 {t.get('deadline')}</div>
                        </div>
                    </div>
                </div>
                """, unsafe_allow_html=True)
                if st.button("🗑️", key=f"del_t_{t['id']}"):
                    state.delete_task(t['id'])
                    st.rerun()

# --- Page: Budget ---
def render_budget():
    st.markdown("<h1 class='shimmer-text'>Financial Oversight</h1>", unsafe_allow_html=True)
    events = state.get_events()
    if not events: return

    eid = st.selectbox("Current Account", options=[e['id'] for e in events],
                       format_func=lambda x: next(e['name'] for e in events if e['id']==x))
    event = next(e for e in events if e['id'] == eid)
    actuals = state.get_budget_actuals(eid)
    
    col1, col2 = st.columns(2)
    with col1:
        st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
        st.subheader("⚜️ Journal of Expenses")
        for cat in DEFAULT_BUDGET_CATEGORIES:
            val = actuals.get(cat, 0.0)
            new_val = st.number_input(f"{cat} (₹)", min_value=0.0, value=float(val), key=f"bud_{eid}_{cat}")
            if new_val != val:
                state.update_actual_spending(eid, cat, new_val)
                st.rerun()
        st.markdown("</div>", unsafe_allow_html=True)
    
    with col2:
        total_actual = sum(actuals.values())
        budget_limit = event.get("budget", 0)
        render_stat_card("Capital Spent", f"₹{total_actual:,.0f}", f"₹{budget_limit - total_actual:,.0f} Remaining")
        if total_actual > 0:
            df_spent = pd.DataFrame([{"Category": k, "Spent": v} for k, v in actuals.items() if v > 0])
            fig = px.pie(df_spent, values="Spent", names="Category", hole=0.5)
            fig.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font_color=ACCENT_GOLD)
            st.plotly_chart(fig, use_container_width=True)

# --- Page: Themes ---
def render_themes():
    st.markdown("<h1 class='shimmer-text'>Curated Ambience</h1>", unsafe_allow_html=True)
    cat = st.radio("Executive Category", options=list(THEME_IDEAS.keys()), 
                   format_func=lambda x: f"{EVENT_TYPES[x]['emoji']} {EVENT_TYPES[x]['label']}", horizontal=True)
    st.markdown("---")
    themes = THEME_IDEAS.get(cat, [])
    cols = st.columns(len(themes) if themes else 1)
    for i, theme in enumerate(themes):
        with cols[i]:
            st.markdown(f"""
            <div class="glass-card" style="height:220px">
                <h3 style="margin-top:0">{theme['emoji']} {theme['name']}</h3>
                <p style="font-size:0.85rem; color:#888">{theme['desc']}</p>
                <div style="position:absolute; bottom:15px; left:15px; font-size:0.6rem; color:{ACCENT_GOLD}">⚜️ LUXE SELECT</div>
            </div>
            """, unsafe_allow_html=True)
            if st.button(f"USE '{theme['name']}'", key=f"tbtn_{theme['name']}"):
                st.toast(f"Theme '{theme['name']}' commissioned.")

# --- Page: AI Assistant ---
def render_ai():
    st.markdown("<h1 class='shimmer-text'>Concierge Intelligence</h1>", unsafe_allow_html=True)
    if "messages" not in st.session_state: st.session_state.messages = []
    for message in st.session_state.messages:
        with st.chat_message(message["role"]): st.markdown(message["content"])
    if prompt := st.chat_input("May I assist your planning?"):
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"): st.markdown(prompt)
        with st.chat_message("assistant"):
            response = st.session_state.ai_agent.get_response(prompt)
            st.markdown(response)
            st.session_state.messages.append({"role": "assistant", "content": response})

# --- Page Logic ---
if st.session_state.current_page == "Dashboard": render_dashboard()
elif st.session_state.current_page == "Events": render_events()
elif st.session_state.current_page == "Timeline": render_timeline()
elif st.session_state.current_page == "Tasks": render_tasks()
elif st.session_state.current_page == "Budget": render_budget()
elif st.session_state.current_page == "Themes": render_themes()
elif st.session_state.current_page == "AI Assistant": render_ai()
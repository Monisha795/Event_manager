import json
import os
import uuid

DATA_FILE = "data.json"

class StateManager:
    def __init__(self):
        self.data = self._load_data()

    def _get_default_state(self):
        return {
            "events": [],
            "tasks": [],
            "budgetActuals": {},
            "settings": {
                "theme": "dark"
            }
        }

    def _load_data(self):
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, "r") as f:
                    data = json.load(f)
                    # Merge with default to ensure all keys exist
                    default = self._get_default_state()
                    for key in default:
                        if key not in data:
                            data[key] = default[key]
                    return data
            except Exception as e:
                print(f"Error loading data: {e}")
        return self._get_default_state()

    def save_data(self):
        try:
            with open(DATA_FILE, "w") as f:
                json.dump(self.data, f, indent=4)
        except Exception as e:
            print(f"Error saving data: {e}")

    # --- Events ---
    def get_events(self):
        return self.data.get("events", [])

    def add_event(self, event_data):
        event_data["id"] = str(uuid.uuid4())
        self.data["events"].append(event_data)
        if "id" in event_data:
            self.data["budgetActuals"][event_data["id"]] = {}
        self.save_data()
        return event_data

    def update_event(self, event_id, updates):
        for i, event in enumerate(self.data["events"]):
            if event["id"] == event_id:
                self.data["events"][i].update(updates)
                self.save_data()
                return True
        return False

    def delete_event(self, event_id):
        self.data["events"] = [e for e in self.data["events"] if e["id"] != event_id]
        if event_id in self.data["budgetActuals"]:
            del self.data["budgetActuals"][event_id]
        # Delete orphan tasks
        self.data["tasks"] = [t for t in self.data["tasks"] if t.get("eventId") != event_id]
        self.save_data()

    # --- Tasks ---
    def get_tasks(self, event_id=None):
        tasks = self.data.get("tasks", [])
        if event_id:
            return [t for t in tasks if t.get("eventId") == event_id]
        return tasks

    def add_task(self, task_data):
        task_data["id"] = str(uuid.uuid4())
        task_data["completed"] = task_data.get("completed", False)
        self.data["tasks"].append(task_data)
        self.save_data()
        return task_data

    def toggle_task(self, task_id):
        for task in self.data["tasks"]:
            if task["id"] == task_id:
                task["completed"] = not task.get("completed", False)
                self.save_data()
                return task
        return None

    def delete_task(self, task_id):
        self.data["tasks"] = [t for t in self.data["tasks"] if t["id"] != task_id]
        self.save_data()

    # --- Budget ---
    def update_actual_spending(self, event_id, category, amount):
        if event_id not in self.data["budgetActuals"]:
            self.data["budgetActuals"][event_id] = {}
        self.data["budgetActuals"][event_id][category] = float(amount)
        self.save_data()

    def get_budget_actuals(self, event_id):
        return self.data["budgetActuals"].get(event_id, {})

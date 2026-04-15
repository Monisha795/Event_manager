import os
import requests
from dotenv import load_dotenv

load_dotenv()

class AIAgent:
    def __init__(self, api_key=None, model=None):
        self.api_key = api_key or os.getenv("GROQ_API_KEY")
        self.model = model or os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
        self.url = "https://api.groq.com/openai/v1/chat/completions"

    def get_response(self, prompt):
        if not self.api_key:
            return "Error: API Key missing. Please check your .env or st.secrets."

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are a helpful and intelligent AI assistant specializing in event planning. "
                        "You help users organize timelines, budgets, checklists, and answer general questions about event logistics. "
                        "If any non-related queries are asked, politely decline and redirect them back to event planning. "
                        "Stay strictly focused on event planning logistics."
                    )
                },
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 1024
        }

        try:
            response = requests.post(self.url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            data = response.json()
            if "choices" in data and len(data["choices"]) > 0:
                return data["choices"][0]["message"]["content"]
            return "Error: No response from AI service."
        except Exception as e:
            return f"Error contacting AI service: {str(e)}"

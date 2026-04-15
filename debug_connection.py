import json
import urllib.request
import ssl
import os

def load_env_file(path='.env'):
    if not os.path.exists(path):
        print("Error: .env file not found!")
        return {}
    env = {}
    with open(path, encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, value = line.split('=', 1)
            env[key.strip()] = value.strip().strip('"').strip("'")
    return env

def test_groq():
    print("--- Groq Connection Debug Tool ---")
    
    env = load_env_file()
    api_key = env.get('GROQ_API_KEY')
    model = env.get('GROQ_MODEL', 'llama3-8b-8192')
    
    if not api_key:
        print("❌ Error: GROQ_API_KEY missing from .env")
        return

    print(f"✅ API Key found: {api_key[:10]}...")
    print(f"✅ Target Model: {model}")
    
    url = 'https://api.groq.com/openai/v1/chat/completions'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {api_key}',
    }
    payload = json.dumps({
        'model': model,
        'messages': [{'role': 'user', 'content': 'Say "Connection Successful"'}],
    }).encode('utf-8')

    print(f"🚀 Sending test request to {url}...")
    
    try:
        context = ssl._create_unverified_context()
        req = urllib.request.Request(url, data=payload, headers=headers, method='POST')
        with urllib.request.urlopen(req, timeout=15, context=context) as resp:
            print(f"📡 Response Status: {resp.status}")
            body = resp.read().decode('utf-8')
            data = json.loads(body)
            content = data['choices'][0]['message']['content']
            print("\n🎉 SUCCESS!")
            print(f"🤖 Groq Response: {content}")
    except Exception as e:
        print("\n❌ CONNECTION FAILED")
        print(f"📝 Error Detail: {str(e)}")
        if hasattr(e, 'read'):
            print(f"📄 Response Body: {e.read().decode('utf-8')}")

if __name__ == "__main__":
    test_groq()

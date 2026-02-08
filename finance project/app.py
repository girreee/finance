from flask import Flask, render_template, request, jsonify
import json
from datetime import date, datetime

app = Flask(__name__)

FILE = "habits.json"
HISTORY_FILE = "conversation_history.json"

def load():
    try:
        with open(FILE) as f:
            return json.load(f)
    except:
        return {}

def save(data):
    with open(FILE, "w") as f:
        json.dump(data, f, indent=2)

def load_history():
    try:
        with open(HISTORY_FILE) as f:
            return json.load(f)
    except:
        return []

def save_history(history):
    with open(HISTORY_FILE, "w") as f:
        json.dump(history, f, indent=2)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    msg = request.json["msg"].lower()
    data = load()
    today = str(date.today())
    
    reply = "🤖 Try commands like: **add reading**, **done gym**, **show**, or **motivate**"
    
    # ADD HABIT
    if msg.startswith("add"):
        habit = msg.replace("add ", "").strip()
        if habit:
            data[habit] = {"streak": 0, "last": "", "created": today}
            save(data)
            reply = f"✅ Habit **'{habit}'** added successfully! Start building your streak today. 🚀"
        else:
            reply = "❌ Please specify a habit name. Example: **add meditation**"
    
    # DONE HABIT
    elif msg.startswith("done"):
        habit = msg.replace("done ", "").strip()
        
        if habit in data:
            if data[habit]["last"] != today:
                data[habit]["streak"] += 1
                data[habit]["last"] = today
                save(data)
                
                streak = data[habit]["streak"]
                if streak >= 7:
                    reply = f"🔥 **Amazing!** {habit} streak: **{streak} days!** You're on fire! 🎉"
                elif streak >= 3:
                    reply = f"💪 **Great job!** {habit} streak: **{streak} days!** Keep it up!"
                else:
                    reply = f"✨ **Nice!** {habit} streak: **{streak} day(s)**. Every journey starts with a single step!"
            else:
                reply = f"✓ You've already completed **{habit}** today. Current streak: **{data[habit]['streak']} days** 🌟"
        else:
            reply = f"❓ Habit **'{habit}'** not found. Add it first with: **add {habit}**"
    
    # SHOW HABITS
    elif "show" in msg or "list" in msg:
        if not data:
            reply = "📝 No habits yet! Start by adding one: **add reading**"
        else:
            text = "📊 **Your Habits:**\n\n"
            for h in data:
                streak = data[h]["streak"]
                fire = "🔥" if streak >= 3 else "⭐"
                text += f"{fire} **{h}** — {streak} day streak\n"
            reply = text
    
    # DELETE HABIT
    elif msg.startswith("delete") or msg.startswith("remove"):
        habit = msg.replace("delete ", "").replace("remove ", "").strip()
        if habit in data:
            del data[habit]
            save(data)
            reply = f"🗑️ Habit **'{habit}'** has been removed."
        else:
            reply = f"❓ Habit **'{habit}'** not found."
    
    # MOTIVATION
    elif "motivate" in msg or "inspire" in msg or "quote" in msg:
        quotes = [
            "💜 Small daily improvements are the key to staggering long-term results.",
            "✨ The secret of getting ahead is getting started.",
            "🌟 Success is the sum of small efforts repeated day in and day out.",
            "💪 Don't watch the clock; do what it does. Keep going.",
            "🔥 The only bad workout is the one that didn't happen.",
            "⭐ Your habits today shape your tomorrow.",
            "🚀 Excellence is not an act, but a habit.",
            "💫 Small steps every day lead to big changes over time."
        ]
        import random
        reply = random.choice(quotes)
    
    # HELP
    elif "help" in msg:
        reply = """📖 **Habit AI Commands:**

• **add [habit]** — Create a new habit
• **done [habit]** — Mark habit complete today  
• **show** — View all your habits
• **delete [habit]** — Remove a habit
• **motivate** — Get an inspiring quote

Example: *add meditation* then *done meditation*"""
    
    # STREAK CHECK
    elif "streak" in msg:
        if not data:
            reply = "📝 No habits tracked yet. Add one to start!"
        else:
            max_habit = max(data.items(), key=lambda x: x[1]["streak"])
            reply = f"🏆 Your best streak: **{max_habit[0]}** with **{max_habit[1]['streak']} days!**"
    
    # Save to conversation history
    history = load_history()
    history.append({
        "user": request.json["msg"],
        "bot": reply,
        "timestamp": datetime.now().isoformat()
    })
    # Keep last 50 conversations
    save_history(history[-50:])
    
    return jsonify({"reply": reply})

@app.route("/history", methods=["GET"])
def get_history():
    return jsonify(load_history())

if __name__ == "__main__":
    app.run(debug=True)

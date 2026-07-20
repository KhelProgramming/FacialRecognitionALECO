#!/bin/bash
echo "🚀 Booting the 3-Tier Architecture..."

# Start Node.js Backend
cd backend
npm run dev &
BACK_PID=$!
cd ..

# Start React Frontend
cd frontend
npm run dev &
FRONT_PID=$!
cd ..

# Start Python AI
cd ai_service
source venv/bin/activate
python3 main.py &
AI_PID=$!
cd ..

echo "✅ All servers are live! (Press CTRL+C to safely shut down everything)"

# This traps the CTRL+C command and kills all three processes at once
trap "kill $BACK_PID $FRONT_PID $AI_PID; echo 'Shutting down servers...'; exit" INT
wait
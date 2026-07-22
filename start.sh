#!/bin/bash
echo "🚀 Booting the 3-Tier Architecture..."

# Start Node.js Backend
cd backend
node src/server.js &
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
export LD_LIBRARY_PATH=$(find $PWD/venv/lib/python3.12/site-packages/nvidia -type d -name "lib" | tr '\n' ':')$LD_LIBRARY_PATH
python main.py &
AI_PID=$!
cd ..

echo "✅ All servers are live! (Press CTRL+C to safely shut down everything)"

# This traps the CTRL+C command and kills all three processes at once
trap "kill $BACK_PID $FRONT_PID $AI_PID; echo -e '\nShutting down servers...'; exit" INT
wait
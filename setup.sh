#!/bin/bash
echo "🌱 Initializing System Setup..."

echo "1/3: Installing Node Backend..."
cd backend
npm install
# Create the .env file if it doesn't exist yet
if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️ Created .env file. Please add your database credentials!"
fi
cd ..

echo "2/3: Installing React Frontend..."
cd frontend
npm install
cd ..

echo "3/3: Installing Python AI..."
cd ai_service
# Create a fresh virtual environment and install packages
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..

echo "✅ All dependencies installed successfully!"
echo "Reminder: Update your backend/.env, then run 'npx prisma db push' and 'npx prisma db seed' inside the backend folder."
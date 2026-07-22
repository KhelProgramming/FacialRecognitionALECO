#!/bin/bash
echo "Initializing System Setup..."

echo "1/3: Installing Node Backend..."
cd backend
npm install
# Create the .env file if it doesn't exist yet
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env file!"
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

# --- NEW: The Interactive Database Setup ---
echo ""
echo "======================================================="
echo " ACTION REQUIRED: Database Configuration"
echo "1. Open the 'backend/.env' file in your code editor."
echo "2. Add your local PostgreSQL database URL."
echo "======================================================="
# This command pauses the script until the user hits Enter
read -p "Press [ENTER] when your .env file is saved and ready..."

echo "Building Database Architecture..."
cd backend
npx prisma db push
echo "Seeding initial data..."
npx prisma db seed
cd ..

echo "All dependencies installed and database built successfully!"
echo "You can now start the application."
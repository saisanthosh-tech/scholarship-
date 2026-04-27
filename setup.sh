#!/bin/bash

# ScholarMatch Quick Start Script
# This script helps you get the project running in minutes

echo "🚀 ScholarMatch - Quick Start Setup"
echo "===================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo -e "${BLUE}Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Node.js not found. Please install Node.js 18+ from https://nodejs.org${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v) found${NC}"
echo ""

# Setup Backend
echo -e "${BLUE}Setting up Backend...${NC}"
cd backend || exit 1
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

# Check for .env file
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠ Backend .env not found. Creating from example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}Please edit backend/.env with your database credentials and OpenAI API key${NC}"
fi
echo -e "${GREEN}✓ Backend ready${NC}"
cd ..
echo ""

# Setup Frontend
echo -e "${BLUE}Setting up Frontend...${NC}"
cd frontend || exit 1
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

# Check for .env.local file
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠ Frontend .env.local not found. Creating from example...${NC}"
    cp .env.example .env.local
fi
echo -e "${GREEN}✓ Frontend ready${NC}"
cd ..
echo ""

echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Edit backend/.env with your database and OpenAI API key"
echo "2. Start backend:  cd backend && npm run dev"
echo "3. Start frontend: cd frontend && npm run dev"
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo -e "${YELLOW}Need help?${NC}"
echo "- Read README.md for detailed instructions"
echo "- Check JUDGES_GUIDE.md for project overview"
echo ""

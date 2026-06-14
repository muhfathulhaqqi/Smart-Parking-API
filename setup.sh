#!/bin/bash

# Smart Parking API - Setup Script

echo "╔════════════════════════════════════════════╗"
echo "║   🚗 Smart Parking API - Setup Script     ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Check if Node.js installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo "✓ Node.js found: $(node --version)"

# Check if npm installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    exit 1
fi

echo "✓ npm found: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed"
echo ""

# Copy .env file
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✓ .env created (update with your settings)"
else
    echo "✓ .env already exists"
fi

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║          ✅ Setup Complete!               ║"
echo "╠════════════════════════════════════════════╣"
echo "║                                            ║"
echo "║  Next steps:                               ║"
echo "║  1. npm run migrate    - Setup database    ║"
echo "║  2. npm run dev        - Start dev server  ║"
echo "║  3. npm run test       - Run tests         ║"
echo "║                                            ║"
echo "║  Or with Docker:                           ║"
echo "║  1. docker-compose up  - Start all services║"
echo "║  2. Open: http://localhost:3000           ║"
echo "║                                            ║"
echo "╚════════════════════════════════════════════╝"

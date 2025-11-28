#!/bin/bash

# 3D Model Converter - Quick Start Script

echo "🔄 3D Model Format Converter"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Clean previous build
if [ -d ".next" ]; then
    echo "🧹 Cleaning previous build..."
    rm -rf .next
    echo ""
fi

echo "🚀 Starting development server..."
echo ""
echo "📱 The application will be available at:"
echo "   Local:  http://localhost:3003"
echo "   Network: http://$(hostname -I | awk '{print $1}'):3003"
echo ""
echo "⏹️  Press Ctrl+C to stop the server"
echo ""

# Start the development server
npm run dev
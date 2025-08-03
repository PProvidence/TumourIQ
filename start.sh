#!/bin/bash

echo ""
echo "==============================================="
echo "       TumourIQ - Brain Tumor Detection"
echo "==============================================="
echo ""

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "⚠️  Port $1 is already in use"
        echo "   Please stop any processes using port $1 or change the port"
        return 1
    fi
    return 0
}

# Check if ports are available
echo "🔍 Checking ports..."
if ! check_port 8000; then
    echo "❌ Cannot start backend - port 8000 is busy"
    exit 1
fi

if ! check_port 5000; then
    echo "❌ Cannot start frontend - port 5000 is busy"
    exit 1
fi

echo "✅ Ports are available"
echo ""

# Start backend
echo "🐍 Starting Python backend server..."
python3 main.py &
BACKEND_PID=$!

# Wait for backend to start
echo "⏳ Waiting for backend to initialize..."
sleep 5

# Check if backend started successfully
if ! ps -p $BACKEND_PID > /dev/null; then
    echo "❌ Backend failed to start"
    exit 1
fi

# Start frontend
echo "⚛️  Starting React frontend server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "==============================================="
echo " 🎉 TumourIQ is starting up!"
echo ""
echo " 🌐 Frontend: http://localhost:5000"
echo " 🔧 Backend:  http://localhost:8000"
echo ""
echo " Please wait a moment for both servers to load"
echo " Press Ctrl+C to stop both servers"
echo "==============================================="
echo ""

# Function to cleanup processes
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    if ps -p $BACKEND_PID > /dev/null; then
        kill $BACKEND_PID
        echo "✅ Backend stopped"
    fi
    if ps -p $FRONTEND_PID > /dev/null; then
        kill $FRONTEND_PID
        echo "✅ Frontend stopped"
    fi
    echo "👋 TumourIQ stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for user interrupt
wait
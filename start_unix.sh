#!/bin/bash
echo "Starting tumourIQ AI..."
echo ""

echo "Starting Python backend..."
source venv/bin/activate
python main.py &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 3

echo "Starting frontend..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "TumourIQ is running!"
echo "Frontend: http://localhost:5050"
echo "Backend: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user interrupt
trap 'kill $BACKEND_PID $FRONTEND_PID; exit' INT
wait

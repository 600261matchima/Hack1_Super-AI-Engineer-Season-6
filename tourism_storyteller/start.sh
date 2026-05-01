#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== Travel Storyteller ==="

# Backend
echo "[1/2] Starting FastAPI backend..."
cd "$ROOT/backend"
pip install -r requirements.txt -q
python main.py &
BACKEND_PID=$!
echo "    Backend PID: $BACKEND_PID"

sleep 2

# Frontend
echo "[2/2] Starting Vite frontend..."
cd "$ROOT/frontend"
npm install --silent
npm run dev &
FRONTEND_PID=$!
echo "    Frontend PID: $FRONTEND_PID"

echo ""
echo "  Backend:  http://localhost:8000"
echo "  Frontend: http://localhost:5173"
echo "  API docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both services."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait

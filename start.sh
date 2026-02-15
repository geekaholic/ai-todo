#!/bin/bash

# Default port
PORT=${PORT:-8080}

# Start Python HTTP server in background
python3 -m http.server "$PORT" &
SERVER_PID=$!

# Wait for server to be ready
sleep 1

# Open in browser
if [[ "$OSTYPE" == "darwin"* ]]; then
    open "http://localhost:$PORT"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open "http://localhost:$PORT"
else
    start "http://localhost:$PORT" 2>/dev/null || echo "Open http://localhost:$PORT in your browser"
fi

# Keep script running and kill server on exit
trap "kill $SERVER_PID" EXIT
wait $SERVER_PID

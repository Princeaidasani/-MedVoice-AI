#!/bin/bash

echo "===================================="
echo "Starting ASHA Worker Interface..."
echo "===================================="
echo

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Dependencies not found!"
    echo "Please run ./setup.sh first to install dependencies."
    echo
    exit 1
fi

echo "Starting development server..."
echo
echo "The ASHA interface will open in your default browser."
echo "URL: http://localhost:3000"
echo
echo "To stop the server, press Ctrl+C in this terminal."
echo
echo "===================================="
echo "ASHA Interface is starting..."
echo "===================================="

# Start the React development server
npm start
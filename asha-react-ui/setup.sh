#!/bin/bash

echo "===================================="
echo "ASHA Worker Interface Setup Script"
echo "===================================="
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from: https://nodejs.org/"
    echo "Download the LTS version and run this script again."
    exit 1
fi

echo "Node.js found: $(node --version)"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not available!"
    echo "Please reinstall Node.js from: https://nodejs.org/"
    exit 1
fi

echo "npm found: $(npm --version)"
echo

echo "Installing dependencies..."
echo "This may take a few minutes..."
echo

# Install dependencies
npm install

if [ $? -ne 0 ]; then
    echo
    echo "ERROR: Failed to install dependencies!"
    echo "Please check your internet connection and try again."
    echo
    echo "If the problem persists:"
    echo "1. Delete node_modules folder: rm -rf node_modules"
    echo "2. Delete package-lock.json file: rm package-lock.json"
    echo "3. Run this script again"
    exit 1
fi

echo
echo "===================================="
echo "Installation completed successfully!"
echo "===================================="
echo
echo "To start the ASHA interface:"
echo "  1. Run: ./start-asha.sh"
echo "  2. Or manually: npm start"
echo
echo "The interface will open at: http://localhost:3000"
echo
echo "For Python backend setup, see README.md"
echo
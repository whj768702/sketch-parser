#!/usr/bin/env bash
# Sketch Parser Skill Entry Point
# Usage: ./skill.sh <sketch-file> [output-dir]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKETCH_FILE="$1"
OUTPUT_DIR="${2:-.}"

# Validate input
if [ -z "$SKETCH_FILE" ]; then
  echo "Usage: $0 <sketch-file> [output-dir]"
  exit 1
fi

if [ ! -f "$SKETCH_FILE" ]; then
  echo "Error: Sketch file not found: $SKETCH_FILE"
  exit 1
fi

# Check dependencies
echo "Checking dependencies..."

if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
  exit 1
fi

if ! command -v npm &> /dev/null; then
  echo "❌ npm is not installed. Please install npm (comes with Node.js)"
  exit 1
fi

if ! command -v unzip &> /dev/null; then
  echo "❌ unzip command is not found. Please install unzip:"
  echo "  - macOS: brew install unzip"
  echo "  - Ubuntu/Debian: sudo apt-get install unzip"
  echo "  - CentOS/RHEL: sudo yum install unzip"
  exit 1
fi

echo "✓ All dependencies are installed"

# Create output directory
mkdir -p "$OUTPUT_DIR"
cd "$OUTPUT_DIR"

# Copy parser script if not already present
if [ ! -f "parse-sketch.js" ]; then
  echo "Copying parser script..."
  cp "$SCRIPT_DIR/scripts/parse-sketch.js" .
fi

# Initialize package.json if not present
if [ ! -f "package.json" ]; then
  echo "Initializing npm package..."
  npm init -y > /dev/null 2>&1
fi

# Run the parser
echo "Parsing sketch file: $SKETCH_FILE"
node parse-sketch.js "$SKETCH_FILE"

echo ""
echo "✓ Parsing complete!"
echo "Output directory: $(pwd)"
echo ""
echo "Generated directories:"
ls -d */ 2>/dev/null || echo "  (no artboards found)"

---
name: sketch-parser
description: Parse Sketch design files (.sketch) and extract layers, styles, text, images into structured JSON. Use this skill when the user mentions sketch files, converting sketch to code, analyzing sketch designs, extracting assets from sketch, or needs to understand the structure of a sketch file. Each artboard is output to its own directory with JSON data and associated images.
---

# Sketch Parser

Parse Sketch design files (`.sketch`) and extract structured data including layer hierarchy, styles, text content, and images. Each artboard is output to a separate directory with its own JSON file and images.

## When to Use

Use this skill when the user:
- Has a `.sketch` file and wants to extract data from it
- Wants to convert Sketch designs to code (first step: extract data)
- Needs to analyze the structure of a Sketch design
- Wants to extract images or assets from a Sketch file
- Mentions "sketch file", "parse sketch", "sketch to json", etc.

## Prerequisites

Before running the parser, check for required dependencies:

```bash
# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
  exit 1
fi

# Check npm
if ! command -v npm &> /dev/null; then
  echo "❌ npm is not installed. Please install npm (comes with Node.js)"
  exit 1
fi

# Check unzip
if ! command -v unzip &> /dev/null; then
  echo "❌ unzip command is not found. Please install unzip:"
  echo "  - macOS: brew install unzip"
  echo "  - Ubuntu/Debian: sudo apt-get install unzip"
  echo "  - CentOS/RHEL: sudo yum install unzip"
  exit 1
fi
```

If any dependency is missing, inform the user with installation instructions and stop.

## Usage

1. **Locate the sketch file** - Ask the user for the path to the `.sketch` file if not provided

2. **Create output directory** - Create a directory for the output (or use current directory)

3. **Copy the parser script** - Copy `scripts/parse-sketch.js` to the output directory

4. **Install dependencies**:
   ```bash
   cd <output-directory>
   npm init -y
   npm install
   ```

5. **Run the parser**:
   ```bash
   node parse-sketch.js <path-to-sketch-file>
   ```

6. **Explain the output** - Tell the user what was generated

## Output Structure

The parser creates one directory per artboard:

```
output/
├── artboard-name-1/
│   ├── artboard-name-1.json    # Layer data
│   └── images/                 # Asset images used by this artboard
│       ├── image1.png
│       └── image2.png
├── artboard-name-2/
│   ├── artboard-name-2.json
│   └── images/
│       └── image3.png
```

Each JSON file contains:
- **meta**: Sketch version info
- **colorSwatches**: Shared color palette
- **page**: The page name this artboard belongs to
- **artboard**: Complete layer hierarchy with:
  - Layer positions (x, y, width, height)
  - Layer types (text, bitmap, group, rectangle, etc.)
  - Styles (fills, borders, shadows, opacity)
  - Text content and typography
  - Image references
  - Child layers (nested structure)

## JSON Structure

```json
{
  "meta": {
    "version": "99.1",
    "build": "158080",
    "sketchVersion": "com.bohemiancoding.sketch3"
  },
  "colorSwatches": [
    {"name": "3366FF", "color": "#3366ff"},
    {"name": "333333", "color": "#333333"}
  ],
  "page": "Page 1",
  "artboard": {
    "id": "...",
    "name": "Confirm Customer Info",
    "type": "artboard",
    "x": 0,
    "y": 0,
    "width": 375,
    "height": 1440,
    "children": [
      {
        "id": "...",
        "name": "Navigation Bar",
        "type": "group",
        "x": 0,
        "y": 44,
        "width": 375,
        "height": 44,
        "style": {
          "fills": [{"color": "#ffffff", "isEnabled": true}]
        },
        "children": [...]
      }
    ]
  }
}
```

## Common Layer Types

- **artboard**: Top-level design canvas
- **group**: Container for other layers
- **text**: Text layer with `text` and `textStyle` properties
- **bitmap**: Image layer with `imageRef` pointing to image file
- **rectangle**: Rectangle shape
- **shapeGroup**: Complex vector shape
- **symbolInstance**: Reusable symbol instance

## Tips

- **File names**: Artboard names with special characters (`/`, `\`, `:`, etc.) are sanitized to `_`
- **Images**: Only images actually used by each artboard are copied to its directory
- **Large files**: Sketch files can be large; parsing may take a few seconds
- **Multiple pages**: All artboards from all pages are extracted

## Example Workflow

```bash
# 1. Check dependencies
node --version  # Should show v14 or higher
npm --version
unzip -v

# 2. Set up
mkdir sketch-output
cd sketch-output
cp <skill-path>/scripts/parse-sketch.js .
npm init -y

# 3. Parse
node parse-sketch.js ~/Downloads/design.sketch

# 4. Explore results
ls -la  # See all artboard directories
cat artboard-name/artboard-name.json | jq '.artboard.children[0]'  # Inspect layers
```

## Troubleshooting

**Error: "command not found: unzip"**
- Install unzip using your package manager (see Prerequisites)

**Error: "ENOENT: no such file or directory"**
- Check that the sketch file path is correct
- Ensure you have read permissions for the file

**Empty images directory**
- The artboard may not use any images
- Check the JSON for `imageRef` fields to confirm

**Artboard name looks weird (has underscores)**
- Original name had special characters that aren't allowed in file names
- Check the `name` field in the JSON for the original name


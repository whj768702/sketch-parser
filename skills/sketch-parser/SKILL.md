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

## Workflow

1. **Check dependencies** - Verify Node.js, npm, and unzip are installed
2. **Locate sketch file** - Get the path to the `.sketch` file from the user
3. **Choose output directory** - Ask user or use current directory
4. **Run the parser** - Execute `./skill.sh <sketch-file> [output-dir]` or manually run the parser script
5. **Verify output** - Check that artboard directories were created with JSON and images
6. **Explain results** - Tell the user what was generated and where to find it

## Rules

- ALWAYS check dependencies before attempting to parse
- NEVER proceed if Node.js, npm, or unzip is missing - inform user with installation instructions
- ALWAYS ask for the sketch file path if not provided
- ALWAYS verify the sketch file exists before attempting to parse
- NEVER overwrite existing output without user confirmation
- ALWAYS explain the output structure to the user after parsing

## Prerequisites

Required dependencies:
- **Node.js** (v14 or higher) - https://nodejs.org/
- **npm** (comes with Node.js)
- **unzip** command:
  - macOS: `brew install unzip`
  - Ubuntu/Debian: `sudo apt-get install unzip`
  - CentOS/RHEL: `sudo yum install unzip`

## Usage

### Quick Start (Recommended)

Use the `skill.sh` entry script for automatic setup and parsing:

```bash
# From the skill directory
cd skills/sketch-parser
./skill.sh <path-to-sketch-file> [output-directory]
```

The script will:
1. Check all dependencies
2. Create output directory
3. Copy parser script
4. Initialize npm package
5. Run the parser
6. Show results

### Manual Usage

If you need more control, use the parser script directly:

```bash
# 1. Copy parser script
cp scripts/parse-sketch.js <output-directory>/

# 2. Initialize npm
cd <output-directory>
npm init -y

# 3. Run parser
node parse-sketch.js <path-to-sketch-file>
```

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
# Using skill.sh (recommended)
cd skills/sketch-parser
./skill.sh ~/Downloads/design.sketch sketch-output

# Explore results
cd sketch-output
ls -la  # See all artboard directories
cat artboard-name/artboard-name.json | jq '.artboard.children[0]'  # Inspect layers
```

Or manually:

```bash
# 1. Check dependencies
node --version  # Should show v14 or higher
npm --version
unzip -v

# 2. Set up
mkdir sketch-output
cd sketch-output
cp ../scripts/parse-sketch.js .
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


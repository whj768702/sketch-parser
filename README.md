# Sketch Parser

Parse Sketch design files (.sketch) and extract layers, styles, text, images into structured JSON.

## Features

- Extract complete layer hierarchy from Sketch files
- Parse styles, text properties, and design tokens
- Export images and assets from artboards
- Generate structured JSON data for each artboard
- Organize output by artboard in separate directories

## Usage

This skill is designed to work with Claude Code. Trigger it by mentioning:
- "parse this sketch file"
- "convert sketch to code"
- "analyze sketch design"
- "extract assets from sketch"

## How It Works

The skill processes `.sketch` files and:
1. Reads the Sketch file structure
2. Extracts layer information, styles, and properties
3. Exports images and visual assets
4. Generates JSON data representing the design structure
5. Organizes output with each artboard in its own directory

## Output Structure

```
output/
├── artboard-1/
│   ├── data.json
│   └── images/
├── artboard-2/
│   ├── data.json
│   └── images/
└── ...
```

Each artboard directory contains:
- `data.json` - Structured layer and style information
- `images/` - Extracted image assets

## Use Cases

- Converting Sketch designs to code
- Extracting design tokens and styles
- Analyzing design structure
- Automating asset extraction
- Design-to-development handoff

## Requirements

- Sketch file (.sketch format)
- Claude Code with sketch-parser skill installed

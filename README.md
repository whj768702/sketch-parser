# Sketch Parser Skill

A [skills.sh](https://skills.sh) compatible skill for parsing Sketch design files and extracting structured data.

## Installation

Install this skill using the skills CLI:

```bash
npx skills add yourusername/sketch-parser
```

## Features

- Extract complete layer hierarchy from Sketch files
- Parse styles, text properties, and design tokens
- Export images and assets from artboards
- Generate structured JSON data for each artboard
- Organize output by artboard in separate directories

## Quick Start

```bash
# Navigate to the skill directory
cd skills/sketch-parser

# Parse sketch file
./skill.sh path/to/design.sketch [output-dir]
```

## Usage with AI Agents

This skill works with Claude Code, Cursor, Continue, and other AI agents that support skills.sh. Trigger it by mentioning:
- "parse this sketch file"
- "convert sketch to code"
- "analyze sketch design"
- "extract assets from sketch"

The AI agent will read the workflow from `SKILL.md` and execute the parsing steps automatically.

## Output Structure

```
output/
├── artboard-name-1/
│   ├── artboard-name-1.json
│   └── images/
├── artboard-name-2/
│   ├── artboard-name-2.json
│   └── images/
└── ...
```

Each artboard directory contains:
- `artboard-name.json` - Structured layer and style information
- `images/` - Extracted image assets used by this artboard

## Requirements

- Node.js (v14 or higher)
- npm (comes with Node.js)
- unzip command

## Documentation

See [skills/sketch-parser/SKILL.md](skills/sketch-parser/SKILL.md) for detailed documentation, workflow steps, and usage examples.

## Use Cases

- Converting Sketch designs to code
- Extracting design tokens and styles
- Analyzing design structure
- Automating asset extraction
- Design-to-development handoff

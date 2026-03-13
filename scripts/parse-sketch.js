#!/usr/bin/env node
/**
 * parse-sketch.js - Parse a .sketch file and output structured JSON per artboard
 * Usage: node parse-sketch.js <path-to.sketch>
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

const sketchFile = process.argv[2];
if (!sketchFile) {
  console.error('Usage: node parse-sketch.js <path-to.sketch>');
  process.exit(1);
}

const absSketchFile = path.resolve(sketchFile);
const outputDir = path.join(__dirname);

// Extract to temp dir
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sketch-'));
console.log(`Extracting ${absSketchFile} to ${tmpDir}...`);
execSync(`unzip -o "${absSketchFile}" -d "${tmpDir}"`, { stdio: 'pipe' });

function readJson(name) {
  const p = path.join(tmpDir, name);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// Parse meta
const meta = readJson('meta.json');
const document = readJson('document.json');

function sketchColorToHex(color) {
  if (!color) return null;
  const r = Math.round((color.red || 0) * 255);
  const g = Math.round((color.green || 0) * 255);
  const b = Math.round((color.blue || 0) * 255);
  const a = color.alpha !== undefined ? color.alpha : 1;
  const rh = r.toString(16).padStart(2, '0');
  const gh = g.toString(16).padStart(2, '0');
  const bh = b.toString(16).padStart(2, '0');
  if (a < 1) {
    const ah = Math.round(a * 255).toString(16).padStart(2, '0');
    return `#${rh}${gh}${bh}${ah}`;
  }
  return `#${rh}${gh}${bh}`;
}

// Parse color swatches
const colorSwatches = [];
if (document && document.sharedSwatches && document.sharedSwatches.objects) {
  for (const swatch of document.sharedSwatches.objects) {
    colorSwatches.push({ name: swatch.name, color: sketchColorToHex(swatch.value) });
  }
}
if (document && document.assets && document.assets.colorAssets) {
  for (const ca of document.assets.colorAssets) {
    colorSwatches.push({ name: ca.name, color: sketchColorToHex(ca.color) });
  }
}

function parseFill(fill) {
  if (!fill) return null;
  return {
    isEnabled: fill.isEnabled,
    color: fill.color ? sketchColorToHex(fill.color) : null,
    fillType: fill.fillType,
    gradient: fill.gradient ? {
      type: fill.gradient.gradientType,
      stops: (fill.gradient.stops || []).map(s => ({
        position: s.position,
        color: sketchColorToHex(s.color),
      })),
    } : null,
  };
}

function parseBorder(border) {
  if (!border) return null;
  return {
    isEnabled: border.isEnabled,
    color: border.color ? sketchColorToHex(border.color) : null,
    thickness: border.thickness,
    position: border.position,
  };
}

function parseShadow(shadow) {
  if (!shadow) return null;
  return {
    isEnabled: shadow.isEnabled,
    color: shadow.color ? sketchColorToHex(shadow.color) : null,
    offsetX: shadow.offsetX,
    offsetY: shadow.offsetY,
    blurRadius: shadow.blurRadius,
    spread: shadow.spread,
  };
}

function parseStyle(style) {
  if (!style) return {};
  return {
    fills: style.fills ? style.fills.map(parseFill) : [],
    borders: style.borders ? style.borders.map(parseBorder) : [],
    shadows: style.shadows ? style.shadows.map(parseShadow) : [],
    opacity: style.contextSettings ? style.contextSettings.opacity : 1,
    blendMode: style.contextSettings ? style.contextSettings.blendMode : 0,
  };
}

function parseTextEncodedAttributes(attr) {
  if (!attr) return {};
  const style = {};
  if (attr.MSAttributedStringFontAttribute) {
    const font = attr.MSAttributedStringFontAttribute;
    if (font.attributes) {
      style.fontName = font.attributes.name;
      style.fontSize = font.attributes.size;
    }
  }
  if (attr.MSAttributedStringColorAttribute) {
    style.color = sketchColorToHex(attr.MSAttributedStringColorAttribute);
  }
  if (attr.paragraphStyle) {
    style.alignment = attr.paragraphStyle.alignment;
    style.lineHeight = attr.paragraphStyle.maximumLineHeight || attr.paragraphStyle.minimumLineHeight || null;
  }
  if (attr.underlineStyle !== undefined) style.underline = attr.underlineStyle;
  if (attr.strikethroughStyle !== undefined) style.strikethrough = attr.strikethroughStyle;
  return style;
}

function parseLayer(layer, depth = 0) {
  const frame = layer.frame || {};
  const result = {
    id: layer.do_objectID,
    name: layer.name,
    type: layer._class,
    x: frame.x || 0,
    y: frame.y || 0,
    width: frame.width || 0,
    height: frame.height || 0,
    isVisible: layer.isVisible !== false,
    isLocked: layer.isLocked || false,
    rotation: layer.rotation || 0,
    style: parseStyle(layer.style),
    children: [],
  };

  if (layer.cornerRadius !== undefined) result.cornerRadius = layer.cornerRadius;
  if (layer.fixedRadius !== undefined && layer.fixedRadius > 0) result.cornerRadius = layer.fixedRadius;
  if (layer.clippingMaskMode !== undefined) result.hasClippingMask = layer.hasClippingMask;

  if (layer._class === 'text') {
    result.text = layer.attributedString ? layer.attributedString.string : '';
    const attrs = layer.style && layer.style.textStyle && layer.style.textStyle.encodedAttributes;
    result.textStyle = parseTextEncodedAttributes(attrs);
    result.textBehavior = layer.textBehaviour;
    if (layer.attributedString && layer.attributedString.attributes) {
      result.textAttributes = layer.attributedString.attributes.map(a => ({
        location: a.location,
        length: a.length,
        style: parseTextEncodedAttributes(a.attributes),
      }));
    }
  }

  if (layer._class === 'bitmap' && layer.image) {
    result.imageRef = layer.image._ref || null;
  }

  if (layer._class === 'symbolInstance') {
    result.symbolId = layer.symbolID;
    result.overrideValues = (layer.overrideValues || []).map(ov => ({
      id: ov.overrideName,
      value: ov.value,
    }));
  }

  if (layer._class === 'shapeGroup' || layer._class === 'shapePath' || layer._class === 'rectangle') {
    if (layer.points) {
      result.points = layer.points.map(p => ({ x: p.curveFrom, y: p.curveTo, point: p.point }));
    }
  }

  if (Array.isArray(layer.layers)) {
    result.children = layer.layers.map(child => parseLayer(child, depth + 1));
  }

  return result;
}

// Collect all image refs from a layer tree
function collectImageRefs(layer, refs = new Set()) {
  if (layer.imageRef) refs.add(layer.imageRef);
  for (const child of (layer.children || [])) {
    collectImageRefs(child, refs);
  }
  return refs;
}

// Parse pages
const pagesDir = path.join(tmpDir, 'pages');
const pageFiles = fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter(f => f.endsWith('.json')) : [];
console.log(`\nFound ${pageFiles.length} page files`);

const extractedImagesDir = path.join(tmpDir, 'images');
let totalArtboards = 0;

for (const pageFile of pageFiles) {
  const pageData = readJson(path.join('pages', pageFile));
  if (!pageData) continue;

  const topLayers = (pageData.layers || []).map(layer => parseLayer(layer));

  // Process each artboard
  for (const artboard of topLayers) {
    totalArtboards++;

    // Sanitize artboard name for filesystem
    const safeName = artboard.name.replace(/[\/\\:*?"<>|]/g, '_');

    // Create artboard directory
    const artboardDir = path.join(outputDir, safeName);
    const artboardImagesDir = path.join(artboardDir, 'images');
    fs.mkdirSync(artboardDir, { recursive: true });
    fs.mkdirSync(artboardImagesDir, { recursive: true });

    // Collect image refs used by this artboard
    const imageRefs = collectImageRefs(artboard);

    // Copy images used by this artboard
    let copiedCount = 0;
    if (fs.existsSync(extractedImagesDir)) {
      for (const imageRef of imageRefs) {
        const imageName = imageRef.split('/').pop();
        const srcPath = path.join(extractedImagesDir, imageName);
        if (fs.existsSync(srcPath)) {
          const destPath = path.join(artboardImagesDir, imageName);
          fs.copyFileSync(srcPath, destPath);
          copiedCount++;
        }
      }
    }

    // Create artboard JSON
    const artboardData = {
      meta: {
        version: meta && meta.appVersion,
        build: meta && meta.build,
        sketchVersion: meta && meta.appBundleId,
      },
      colorSwatches,
      page: pageData.name,
      artboard,
    };

    const jsonPath = path.join(artboardDir, `${safeName}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(artboardData, null, 2));

    const layerCount = countLayers(artboard);
    console.log(`\n✓ Artboard: "${artboard.name}" (${artboard.width}x${artboard.height})`);
    console.log(`  - ${layerCount} layers`);
    console.log(`  - ${copiedCount} images`);
    console.log(`  - Output: ${artboardDir}/`);
  }
}

// Cleanup temp
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n✓ Parsed ${totalArtboards} artboards from ${pageFiles.length} pages`);
console.log(`✓ Output directory: ${outputDir}`);

function countLayers(layer) {
  let count = 1;
  for (const child of (layer.children || [])) count += countLayers(child);
  return count;
}

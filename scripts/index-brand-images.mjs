#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const BRAND_SLUGS = ['tekora', 'bernie', 'ashandbill', 'puresprout'];

const VALID_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'avif']);

/**
 * Matches `<slug><number>.<ext>` case-insensitively where number is 1..12
 * and extension is png, jpg, jpeg, webp, or avif.
 */
export function parseBrandFilename(slug, filename) {
  const regex = new RegExp(`^${slug}(\\d+)\\.([a-zA-Z0-9]+)$`, 'i');
  const match = filename.match(regex);
  if (!match) return null;

  const numStr = match[1];
  const ext = match[2].toLowerCase();
  if (!VALID_EXTENSIONS.has(ext)) return null;

  const num = Number.parseInt(numStr, 10);
  if (!Number.isInteger(num) || num < 1 || num > 12) return null;

  return {
    number: num,
    extension: ext,
    filename,
  };
}

/**
 * Checks whether an ignored file looks like it was intended as a brand image
 * (e.g. `Tekora 1.png`, `tekora_1.png`, `tekora-01.jpg`, `tekora13.png`)
 * and returns a suggested canonical filename (`<slug><n>.<ext>`).
 */
export function inspectMisnamedBrandFile(slug, filename) {
  if (filename === '.gitkeep' || filename.toLowerCase() === 'readme.md' || filename.startsWith('.')) {
    return null;
  }
  if (parseBrandFilename(slug, filename)) {
    return null;
  }

  const extMatch = filename.match(/\.([a-zA-Z0-9]+)$/);
  const rawExt = extMatch ? extMatch[1].toLowerCase() : 'png';
  const suggestedExt = VALID_EXTENSIONS.has(rawExt) ? rawExt : 'png';
  const numMatch = filename.match(/(\d+)/);
  const rawNum = numMatch ? Number.parseInt(numMatch[1], 10) : 1;
  const clampedNum = Math.min(Math.max(rawNum || 1, 1), 12);

  return {
    filename,
    suggestion: `${slug}${clampedNum}.${suggestedExt}`,
  };
}

async function generateBlurDataUrl(filePath) {
  const buf = await sharp(filePath)
    .resize(16, 16, { fit: 'inside' })
    .webp({ quality: 45 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

export async function indexBrandImages({
  brandsRoot = path.resolve(process.cwd(), 'public/media/brands'),
  outputPaths = [
    path.resolve(process.cwd(), 'src/content/generated/brand-media.json'),
    path.resolve(process.cwd(), 'content/generated/brand-media.json'),
  ],
  silent = false,
} = {}) {
  const result = {
    generatedAt: new Date().toISOString(),
    brands: {},
  };

  const summaryLines = [];

  for (const slug of BRAND_SLUGS) {
    const dir = path.join(brandsRoot, slug);
    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      entries = [];
    }

    const matched = [];
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const parsed = parseBrandFilename(slug, entry.name);
      if (parsed) {
        matched.push(parsed);
      }
    }

    matched.sort((a, b) => a.number - b.number || a.filename.localeCompare(b.filename));

    const images = [];
    for (const item of matched) {
      const fullPath = path.join(dir, item.filename);
      try {
        const meta = await sharp(fullPath).metadata();
        const width = meta.width || 1600;
        const height = meta.height || 1000;
        const blurDataURL = await generateBlurDataUrl(fullPath);

        images.push({
          number: item.number,
          filename: item.filename,
          src: `/media/brands/${slug}/${item.filename}`,
          width,
          height,
          aspectRatio: Number((width / height).toFixed(4)),
          blurDataURL,
        });
      } catch (err) {
        if (!silent) {
          console.warn(
            `  ⚠ [brands:index] Skipping unreadable image ${slug}/${item.filename}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    }

    result.brands[slug] = {
      slug,
      count: images.length,
      images,
    };

    if (images.length > 0) {
      summaryLines.push(
        `  ✓ ${slug.padEnd(11)}: ${images.length} ${images.length === 1 ? 'image ' : 'images'} (${images.map((i) => i.filename).join(', ')})`,
      );
    } else {
      summaryLines.push(`  • ${slug.padEnd(11)}: 0 images (waiting for uploads)`);
    }
  }

  const jsonContent = `${JSON.stringify(result, null, 2)}\n`;
  for (const outPath of outputPaths) {
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, jsonContent, 'utf8');
  }

  if (!silent) {
    console.log('[brands:index] Brand upload folder scan summary:');
    for (const line of summaryLines) {
      console.log(line);
    }
  }

  return result;
}

export async function checkBrandImages({
  brandsRoot = path.resolve(process.cwd(), 'public/media/brands'),
  silent = false,
} = {}) {
  const MAX_BYTES = 3 * 1024 * 1024; // 3 MB
  const MAX_WIDTH = 3000;
  const warnings = [];

  for (const slug of BRAND_SLUGS) {
    const dir = path.join(brandsRoot, slug);
    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      entries = [];
    }

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const fullPath = path.join(dir, entry.name);
      const parsed = parseBrandFilename(slug, entry.name);

      if (!parsed) {
        const misnamed = inspectMisnamedBrandFile(slug, entry.name);
        if (misnamed) {
          warnings.push({
            slug,
            filename: entry.name,
            kind: 'pattern',
            message: `${slug}/${entry.name} does not match <slug><number>.<ext>. Suggested name: ${misnamed.suggestion}`,
          });
        }
        continue;
      }

      try {
        const stat = await fs.stat(fullPath);
        if (stat.size > MAX_BYTES) {
          const mb = (stat.size / (1024 * 1024)).toFixed(2);
          warnings.push({
            slug,
            filename: entry.name,
            kind: 'file-size',
            message: `${slug}/${entry.name} is ${mb} MB (recommended under 3 MB).`,
          });
        }

        const meta = await sharp(fullPath).metadata();
        if (meta.width && meta.width > MAX_WIDTH) {
          warnings.push({
            slug,
            filename: entry.name,
            kind: 'dimensions',
            message: `${slug}/${entry.name} is ${meta.width}px wide (recommended at most 3000px wide).`,
          });
        }
      } catch (err) {
        warnings.push({
          slug,
          filename: entry.name,
          kind: 'unreadable',
          message: `${slug}/${entry.name} could not be inspected: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }
  }

  if (!silent) {
    if (warnings.length === 0) {
      console.log('[brands:check] All brand upload folders are clean (0 warnings).');
    } else {
      console.warn(`[brands:check] Found ${warnings.length} warning(s):`);
      for (const w of warnings) {
        console.warn(`  ⚠ ${w.message}`);
      }
    }
  }

  return warnings;
}

const isMain = Boolean(
  process.argv[1] && process.argv[1].endsWith('index-brand-images.mjs'),
);

if (isMain) {
  const mode = process.argv.includes('--check') ? 'check' : 'index';
  if (mode === 'check') {
    checkBrandImages().catch((err) => {
      console.warn('[brands:check] Warning check encountered an error:', err);
      process.exit(0); // never fail the build
    });
  } else {
    indexBrandImages().catch((err) => {
      console.error('[brands:index] Failed to index brand images:', err);
      process.exit(1);
    });
  }
}

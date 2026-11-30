const path = require('path');
const fs = require('fs');

const GALLERY_DIR = path.join(__dirname, '..', 'assets', 'images', 'gallery');
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.svg', '.webp', '.gif']);

function formatTitle(name) {
  const nameWithoutExt = path.parse(name).name;
  return nameWithoutExt
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, c => c.toUpperCase());
}

function determineCategoryFromFilename(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('excavation') || lower.includes('trench') || lower.includes('dig')) return 'Field Excavation';
  if (lower.includes('auditorium') || lower.includes('seminar') || lower.includes('colloquium') || lower.includes('lecture') || lower.includes('boardroom')) return 'National Seminar';
  if (lower.includes('pavilion') || lower.includes('heritage') || lower.includes('monument') || lower.includes('conservation') || lower.includes('lab')) return 'Heritage Conservation';
  if (lower.includes('aerial') || lower.includes('arial') || lower.includes('campus') || lower.includes('convocation') || lower.includes('facade') || lower.includes('plaza')) return 'Campus Convocation';
  return 'Campus Archives';
}

function scanGallery(dir, relativeDir = '') {
  let results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const subRel = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      results = results.concat(scanGallery(fullPath, subRel));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_IMAGE_EXTS.has(ext)) {
        const stats = fs.statSync(fullPath);
        
        let category = '';
        if (relativeDir) {
          const topFolder = relativeDir.split('/')[0];
          category = formatTitle(topFolder);
        } else {
          category = determineCategoryFromFilename(entry.name);
        }

        const title = formatTitle(entry.name);

        results.push({
          filename: entry.name,
          relativePath: subRel,
          src: `/assets/images/gallery/${subRel}`,
          title: title,
          category: category,
          subfolder: relativeDir || null,
          date: stats.mtime.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          }),
          mtime: stats.mtimeMs
        });
      }
    }
  }

  return results;
}

const images = scanGallery(GALLERY_DIR);
images.sort((a, b) => b.mtime - a.mtime);
console.log('Total images scanned:', images.length);
const categories = [...new Set(images.map(img => img.category))];
console.log('Categories:', categories);
categories.forEach(c => {
  console.log(`- ${c}: ${images.filter(i => i.category === c).length} images`);
});

// Update assets/data/gallery.json with full manifest
const outputPath = path.join(__dirname, '..', 'assets', 'data', 'gallery.json');
fs.writeFileSync(outputPath, JSON.stringify(images, null, 2), 'utf8');
console.log('Updated assets/data/gallery.json successfully!');

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const files = [
  'index.html',
  'whos-who.html',
  'gallery.html',
  'docs.html',
  'coming-soon.html',
  'hi/index.html',
  'hi/whos-who.html',
  'hi/gallery.html',
  'hi/docs.html',
  'hi/coming-soon.html'
];

const authScripts = '<script src="/assets/js/auth.js"></script><script src="/assets/js/auth-header.js" defer></script>';

files.forEach(relPath => {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn('File not found:', relPath);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf8');

  // Check if already injected
  if (content.includes('auth-header.js')) {
    console.log('Already injected:', relPath);
    return;
  }

  // If mobile-nav.js is present, inject right before or after it
  if (content.includes('/assets/js/mobile-nav.js')) {
    content = content.replace(
      '/assets/js/mobile-nav.js" defer></script>',
      '/assets/js/mobile-nav.js" defer></script>' + authScripts
    );
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('Injected via mobile-nav.js:', relPath);
  } else if (content.includes('</head>')) {
    content = content.replace('</head>', authScripts + '</head>');
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('Injected via </head>:', relPath);
  } else {
    console.error('Could not find injection point for:', relPath);
  }
});

console.log('Script injection complete.');

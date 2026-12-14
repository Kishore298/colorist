import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const clientDir = path.join(rootDir, 'client');
const serverDir = path.join(rootDir, 'server');
const deployDir = path.join(rootDir, 'deploy');

function copyDirRecursive(src, dest, excludeNames = new Set()) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (excludeNames.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath, excludeNames);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('[Deploy] Building client production bundle...');
execSync('npm run build', { cwd: clientDir, stdio: 'inherit' });

console.log('[Deploy] Preparing deploy/ folder...');
fs.rmSync(deployDir, { recursive: true, force: true });

const outPublicHtml = path.join(deployDir, 'public_html');
const outServer = path.join(deployDir, 'colorist-api');

copyDirRecursive(path.join(clientDir, 'dist'), outPublicHtml);
copyDirRecursive(
  serverDir,
  outServer,
  new Set(['node_modules', '.env', 'media', '.git'])
);

// Ensure empty media directory instructions exist
fs.mkdirSync(path.join(outPublicHtml, 'media', 'incoming'), { recursive: true });

console.log('[Deploy] Ready!');
console.log(`  - Upload contents of ${outPublicHtml} -> cPanel public_html/`);
console.log(`  - Upload contents of ${outServer} -> cPanel ~/colorist-api/`);

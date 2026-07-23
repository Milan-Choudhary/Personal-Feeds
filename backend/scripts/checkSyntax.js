import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const findJavaScriptFiles = (directory) => {
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = join(directory, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      return findJavaScriptFiles(fullPath);
    }

    return fullPath.endsWith('.js') ? [fullPath] : [];
  });
};

const files = findJavaScriptFiles('src');

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });

  if (result.status !== 0) {
    process.exit(result.status);
  }
}

console.log(`Checked ${files.length} backend JavaScript files.`);


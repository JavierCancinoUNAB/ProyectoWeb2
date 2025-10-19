import { promises as fs } from 'fs';
import path from 'path';

// Pequeño parser .env sin dependencias
async function readDotEnv(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const lines = raw.split(/\r?\n/);
    const env = {};
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      // Quitar comillas si vienen envueltas
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      env[key] = val;
    }
    return env;
  } catch {
    return {};
  }
}

async function main() {
  const root = process.cwd();
  const envPath = path.join(root, '.env');
  const outDir = path.join(root, 'src', 'assets');
  const outFile = path.join(outDir, 'env.js');

  const env = await readDotEnv(envPath);

  const lines = [
    '// Auto-generated from .env. Do not edit manually.\n',
    '(function (w) {',
    '  w.__env = w.__env || {};',
  ];

  if (env.OPENWEATHER_API_KEY) {
    lines.push(`  w.__env.OPENWEATHER_API_KEY = ${JSON.stringify(env.OPENWEATHER_API_KEY)};`);
  } else {
    lines.push('  // OPENWEATHER_API_KEY no definido en .env; se usará fallback de environment.ts');
  }

  // Opcionales para futuro
  if (env.OPENWEATHER_BASE_URL) {
    lines.push(`  w.__env.OPENWEATHER_BASE_URL = ${JSON.stringify(env.OPENWEATHER_BASE_URL)};`);
  }
  if (env.OPENWEATHER_DEFAULT_CITY) {
    lines.push(`  w.__env.OPENWEATHER_DEFAULT_CITY = ${JSON.stringify(env.OPENWEATHER_DEFAULT_CITY)};`);
  }
  if (env.OPENWEATHER_CACHE_MINUTES) {
    lines.push(`  w.__env.OPENWEATHER_CACHE_MINUTES = ${JSON.stringify(env.OPENWEATHER_CACHE_MINUTES)};`);
  }

  lines.push('})(window);', '');

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, lines.join('\n'), 'utf8');
  console.log(`Generado ${path.relative(root, outFile)} desde .env`);
}

main().catch(err => { console.error(err); process.exit(1); });

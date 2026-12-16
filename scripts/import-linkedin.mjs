// Importa os cargos do export oficial do LinkedIn para src/data/linkedin.json.
// 1. LinkedIn → Configurações → Privacidade de dados → "Obter uma cópia dos seus dados" → marque "Positions" (ou tudo).
// 2. Baixe o .zip, extraia e rode:  npm run linkedin -- caminho/para/Positions.csv
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Uso: npm run linkedin -- caminho/para/Positions.csv');
  process.exit(1);
}

// CSV com aspas, vírgulas e quebras de linha dentro dos campos
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
// "Nov 2025" -> "2025-11"; "2025" -> "2025-01"; vazio -> undefined
const ym = (s) => {
  const m = s.trim().match(/^(?:([A-Za-z]{3})[a-z]*\s+)?(\d{4})$/);
  if (!m) return undefined;
  return `${m[2]}-${String(months[m[1]?.toLowerCase()] ?? 1).padStart(2, '0')}`;
};

const [header, ...rows] = parseCsv(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const col = (name) => header.findIndex((h) => h.trim().toLowerCase() === name);
const idx = { company: col('company name'), title: col('title'), description: col('description'), location: col('location'), start: col('started on'), end: col('finished on') };
if (Object.values(idx).some((i) => i < 0)) {
  console.error('Colunas não encontradas. Esperado: Company Name, Title, Description, Location, Started On, Finished On.');
  process.exit(1);
}

const positions = rows
  .map((r) => ({
    company: r[idx.company].trim(),
    title: r[idx.title].trim(),
    location: r[idx.location].trim(),
    start: ym(r[idx.start]),
    end: ym(r[idx.end]),
    description: r[idx.description].trim(),
  }))
  .filter((p) => p.company && p.start)
  .sort((a, b) => (b.end ?? '9999').localeCompare(a.end ?? '9999') || b.start.localeCompare(a.start));

writeFileSync('src/data/linkedin.json', JSON.stringify(positions, null, 2) + '\n');
console.log(`ok: ${positions.length} cargos em src/data/linkedin.json`);
for (const p of positions) console.log(`  ${p.start} – ${p.end ?? 'atual'}  ${p.company} | ${p.title}`);

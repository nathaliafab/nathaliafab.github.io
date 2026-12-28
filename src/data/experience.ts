// Experiência do currículo: vem só do LinkedIn (src/data/linkedin.json, criado por `npm run linkedin`).
// Sem o arquivo, a experiência fica vazia e a seção some do currículo.
interface Position {
  company: string;
  title: string;
  location?: string;
  /** AAAA-MM */
  start: string;
  end?: string;
  description: string;
}

const imported = import.meta.glob<Position[]>('./linkedin.json', { eager: true, import: 'default' });

/** "• a • b" ou "• a\n• b" -> ['a', 'b'] (o LinkedIn exporta os marcadores na mesma linha); texto corrido sem marcadores vira um item só. */
const toBullets = (text: string) =>
  text
    .split(/\r?\n|\s*•\s*/)
    .map((l) => l.replace(/^\s*[-*]\s+/, '').trim())
    .filter(Boolean);

/** Cargos agrupados por empresa, na ordem do LinkedIn. */
export const experience: { org: string; place?: string; roles: (Position & { bullets: string[] })[] }[] = [];
for (const p of Object.values(imported)[0] ?? []) {
  const org = p.company.split(' - ')[0];
  let group = experience.find((o) => o.org === org);
  if (!group) experience.push((group = { org, place: p.location || undefined, roles: [] }));
  group.roles.push({ ...p, bullets: toBullets(p.description) });
}

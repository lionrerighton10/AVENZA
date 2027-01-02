// Asks Claude for 3 cities and 3 places, checks each against Wikipedia, and saves data/destinations.json.
// If anything goes wrong the script fails and yesterday's file stays as it is.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) throw new Error('Add ANTHROPIC_API_KEY under Settings > Secrets and variables > Actions.');

const old = await readFile('data/destinations.json', 'utf8').then(JSON.parse).catch(() => null);
const recent = old ? [...old.cities, ...old.places].map(p => p.name).join(', ') : 'none';

const prompt = `Today is ${new Date().toISOString().slice(0, 10)}. Choose destinations for a travel app with many users in Kenya.
Give 5 cities and 5 places to experience (beaches, mountains, parks, landmarks) from around the world, varied and suited to the season.
Do not repeat any of: ${recent}.
Reply with JSON only: {"cities":[item],"places":[item]}. Each item has:
"name", "country", "description" (under 60 characters), "wiki" (exact English Wikipedia article title),
"airport" (IATA code of the nearest main airport), "highlights" (3 short strings),
"style" (one of "city","coast","mountain","temple"), "kind" (for example "Beach" or "Wildlife park").`;

const res = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
  body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
});
const data = await res.json();
if (!res.ok) throw new Error(`Claude API ${res.status}: ${data.error?.message}`);
const text = data.content.filter(b => b.type === 'text').map(b => b.text).join('');
const ideas = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));

const str = (v, max) => typeof v === 'string' && v.trim() && v.length <= max;

// Keep only entries that are real places with a photo.
async function check(item) {
  if (!str(item.name, 60) || !str(item.country, 60) || !str(item.description, 120) || !str(item.wiki, 120)) return null;
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=coordinates|pageimages&piprop=thumbnail|name&pithumbsize=900&titles=' + encodeURIComponent(item.wiki);
  const wiki = await (await fetch(url, { headers: { 'User-Agent': 'AVENZA daily picks (github.com/lionrerighton10/AVENZA)' } })).json();
  const page = Object.values(wiki.query?.pages ?? {})[0];
  if (!page?.coordinates || !page.thumbnail) return null;
  return {
    name: item.name, country: item.country, city: item.country, description: item.description,
    airport: /^[A-Z]{3}$/.test(item.airport) ? item.airport : '',
    highlights: (Array.isArray(item.highlights) ? item.highlights : []).filter(h => str(h, 80)).slice(0, 3),
    style: ['city', 'coast', 'mountain', 'temple'].includes(item.style) ? item.style : 'city',
    kind: str(item.kind, 30) ? item.kind : 'Place',
    image: page.thumbnail.source, file: page.pageimage,
  };
}

async function pick(list) {
  const good = [];
  for (const item of Array.isArray(list) ? list : []) {
    const checked = await check(item);
    if (checked) good.push(checked);
    if (good.length === 3) return good;
  }
  throw new Error('Not enough verified places; keeping the previous list.');
}

const result = { updated: new Date().toISOString(), cities: await pick(ideas.cities), places: await pick(ideas.places) };
await mkdir('data', { recursive: true });
await writeFile('data/destinations.json', JSON.stringify(result, null, 2) + '\n');
console.log([...result.cities, ...result.places].map(p => p.name).join(', '));

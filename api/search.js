// Public, read-only dictionary lookup. Validate inputs and bound results.
import dictData from '../data/jmdict_light.json' with { type: 'json' };
const entries = Object.values(dictData);
const cache = new Map();
export default function handler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).json({ error:'Method not allowed' });
    }
    const raw = req.query?.q;
    if (raw == null || raw === '') return res.status(200).json([]);
    if (typeof raw !== 'string' || raw.length > 64) return res.status(400).json({error:'Invalid query'});
    const query = raw.normalize('NFKC').toLowerCase().trim();
    if (!query) return res.status(200).json([]);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    if(cache.has(query)) {
        const result=cache.get(query);cache.delete(query);cache.set(query,result);
        return res.status(200).json(result);
    }
    // Exact meaning and exact aliases precede partial matches; retain bounded output.
    const buckets = [[], [], []];
    const japanese = /[\u3040-\u30ff\u3400-\u9fff]/.test(query);
    for (const data of entries) {
        if (!Array.isArray(data.searchKeys)) continue;
        const keys = data.searchKeys.filter(key=>typeof key==='string');
        const score = data.meaning===query || data.word===query ? 0 : keys.includes(query) ? 1 : keys.some(key=>key.includes(query)) ? 2 : -1;
        if(score<0 || buckets[score].length>=10) continue;
        const result={word:data.word,meaning:data.meaning,explanation:data.explanation};
        if(japanese && score<2) result.alternatives=keys.filter(key=>/^[a-z][a-z ,'-]{0,79}$/i.test(key)&&key!==data.word).slice(0,8);
        buckets[score].push(result);
        if(buckets[0].length===10)break;
    }
    const results=buckets.flat().slice(0,10);
    cache.set(query,results);
    if(cache.size>128)cache.delete(cache.keys().next().value);
    return res.status(200).json(results);
}

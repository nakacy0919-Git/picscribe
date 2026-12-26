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
    const query = raw.toLowerCase().trim();
    if (!query) return res.status(200).json([]);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    if(cache.has(query)) {
        const result=cache.get(query);cache.delete(query);cache.set(query,result);
        return res.status(200).json(result);
    }
    const results = [];
    for (const data of entries) {
        if (Array.isArray(data.searchKeys)&&data.searchKeys.some(key=>typeof key==='string'&&key.includes(query))) {
            results.push({word:data.word,meaning:data.meaning,explanation:data.explanation});
            if (results.length >= 10) break;
        }
    }
    cache.set(query,results);
    if(cache.size>128)cache.delete(cache.keys().next().value);
    return res.status(200).json(results);
}

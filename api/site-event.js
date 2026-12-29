import { createHmac } from 'node:crypto';

// This function lives on the public site. Never expose the signing secret or the CRM address to browsers.
const fieldNames = ['kind','ref','visit','source','landing','page','lang'];
const buckets = new Map();
function limited(ip) {
  const min = Math.floor(Date.now()/60000);
  if(buckets.size>4096) {
    for (const [key,v] of buckets) if(v.min!==min)buckets.delete(key);
    if(buckets.size>4096 && !buckets.has(ip))return true;
  }
  let b=buckets.get(ip);
  if(b?.min!==min){b={min,n:0};buckets.set(ip,b)}
  return ++b.n>180;
}
const code=(s,re)=>typeof s==='string'&&re.test(s.toUpperCase())?s.toUpperCase():'';
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const end=n=>res.status(n).end();
  if(req.method!=='POST')return end(405);
  const h=req.headers;
  if(!['https://www.kfysmart.com','https://kfysmart.com'].includes(h.origin) ||
      h.origin!=='https://'+h.host || (h['sec-fetch-site'] && h['sec-fetch-site']!=='same-origin'))return end(403);
  if(!/^application\/json(?:;|$)/i.test(h['content-type']||''))return end(415);
  if(Number(h['content-length'])>1200)return end(413);
  const key=process.env.KFY_JOURNEY_KEY;
  const target=process.env.KFY_JOURNEY_ENDPOINT;
  if(!/^[A-Fa-f0-9]{64}$/.test(key||'') || !/^https:\/\/[a-zA-Z0-9.-]+(:[0-9]{2,5})?\/api\/webhooks\/site-event$/.test(target||''))return end(503);
  if(process.env.VERCEL_ENV && process.env.VERCEL_ENV!=='production')return end(403);
  const a=req.body;
  const health=a?.kind==='health' && Object.keys(a).length===1;
  if(!health && (!a || typeof a!=='object' || Object.keys(a).length!==fieldNames.length ||
      !fieldNames.every(f=>typeof a[f]==='string' && a[f].length<=140) ||
      !['entry','whatsapp','email','form_whatsapp','form_email','form_submit'].includes(a.kind) ||
      !/^[A-F0-9]{12}$/.test(a.ref) || !/^[A-F0-9]{24}$/.test(a.visit) ||
      !['chatgpt','google','facebook','bing','linkedin','perplexity','gemini','instagram','direct','internal_missing','other','unknown'].includes(a.source) ||
      ![a.page,a.landing].every(p=>/^\/[A-Za-z0-9_.\/-]{0,139}$/.test(p)&&!p.includes('//')&&!p.includes('..')) ||
      !/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(a.lang)))return end(400);
  const ip=h['x-real-ip']||req.socket?.remoteAddress||'unknown';
  // Ephemeral, per-instance throttling only. No IPs in storage or payloads.
  const bucket=createHmac('sha256',key).update(String(ip)).digest('hex');
  if(limited(bucket))return end(429);
  const country=code(h['x-vercel-ip-country'],/^[A-Z]{2}$/);
  const region=country?code(h['x-vercel-ip-country-region'],/^[A-Z0-9]{1,5}$/):'';
  const payload=JSON.stringify(health?{kind:'health'}:{...a,country,region});
  const ts=String(Date.now()),mac=createHmac('sha256',key).update(ts+'.'+payload).digest('hex');
  try{
    const r=await fetch(target,{method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),body:payload,
      headers:{'content-type':'application/json','x-kfy-time':ts,'x-kfy-signature':mac}});
    return end(r.status===204?204:r.status===429?429:502);
  }catch{return end(503)}
}

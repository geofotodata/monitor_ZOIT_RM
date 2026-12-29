// Shared, source-grounded calculations for the public portal.
export const statuses = ['Terminada', 'En ejecución', 'Pendiente', 'Sin seguimiento'];
export const statusClass = (status) => ({ Terminada: 'done', 'En ejecución': 'doing', Pendiente: 'pending' })[status] || 'untracked';
export const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CL').replace(/\s+/g, ' ').trim();
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]);
export function progressValue(value) {
  const clean = String(value ?? '').trim().replace(/%$/, '').trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(clean)) return null;
  const number = Number(clean.replace(',', '.'));
  return number >= 0 && number <= 100 ? number : null;
}
export function safeHref(value) {
  try {
    const url = new URL(String(value), 'https://portal.example/');
    return ['https:', 'http:'].includes(url.protocol) ? escapeHtml(value) : '#';
  } catch { return '#'; }
}
export function linkedActions(entity, actions) {
  // Only exact normalized names in the responsible field count; no inferred aliases.
  return actions.filter((action) => String(action.owner ?? '').split(/[\/;\n]/).some((owner) => normalize(owner) === normalize(entity.name)));
}
export function actorCategory(entity) {
  return /acciones? vinculad/.test(normalize(entity.category)) ? 'Sin clasificación sectorial' : (entity.category || 'Sin clasificación sectorial');
}
export function filterActions(actions, filters) {
  const query = normalize(filters.query);
  return actions.filter((a) => (filters.status === 'Todas' || a.status === filters.status)
    && (filters.line === 'Todas' || a.line === filters.line)
    && (!filters.actorIds || filters.actorIds.includes(a.id))
    && normalize([a.name, a.owner, a.indicator, a.line, a.id, `ACC-${String(a.id).padStart(3, '0')}`].join(' ')).includes(query));
}
export function groupActions(actions, field) {
  const grouped = new Map();
  actions.forEach((action) => { const key = action[field] || 'Sin información'; if (!grouped.has(key)) grouped.set(key, []); grouped.get(key).push(action); });
  return [...grouped].map(([name, items]) => ({ name, items }));
}

/** Validate the regional aggregation contract; never treat missing records as zero. */
export function validPublicActions(actions) {
  return Array.isArray(actions) && actions.length > 0
    && actions.every(a=>a && Number.isInteger(a.id) && statuses.includes(a.status))
    && new Set(actions.map(a=>a.id)).size === actions.length;
}

/** O(n) counts from the selected, available territories. No average progress is inferred. */
export function summarizeRegions(regions, territory='Todas') {
  const selected=regions.filter(r=>territory==='Todas'||r.id===territory);
  const available=selected.filter(r=>validPublicActions(r.actions));
  const counts=Object.fromEntries(statuses.map(s=>[s,0]));
  for(const region of available)for(const action of region.actions)counts[action.status]++;
  return {counts,total:available.reduce((n,r)=>n+r.actions.length,0),available:available.length,missing:selected.length-available.length};
}

// Explicit contract. Enable only after the deployed Worker has been checked against
// this schema and anonymous requests are verified not to return private fields.
export const PUBLIC_SUMMARY_SCHEMA = 'zoit-public-summary-v1';
export const PUBLIC_LEGACY_SAFE_SCHEMA = 'zoit-public-legacy-safe-v1';
const approvedSchemas=new Set([PUBLIC_SUMMARY_SCHEMA,PUBLIC_LEGACY_SAFE_SCHEMA]);
export const PUBLIC_SUMMARY_API = 'https://monitor-zoit-rm-public-api.monitor-zoit-rm.workers.dev';
const ownKeys = (object, allowed, required=allowed) => Boolean(object && typeof object==='object'&&!Array.isArray(object)&&Object.keys(object).every(k=>allowed.includes(k))&&required.every(k=>Object.hasOwn(object,k)));
const safeMetric = value => value===null||value===''||(
  (typeof value==='number'||typeof value==='string')&&String(value).length<=12&&progressValue(value)!==null);
const validProgress = safeMetric;
const publishedAt = value => typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(value)&&Number.isFinite(Date.parse(value));

/** A version mismatch, incomplete action set or extra field rejects the entire publication.
 *  The official catalog is authoritative for every descriptive field; the network can only
 *  contribute validated published statuses, numeric progress, and precise period results. */
export function mergePublicSummary(baseline, payload, expectedTerritory) {
  if(!validPublicActions(baseline?.actions))throw Error('Catálogo oficial no disponible');
  if(!ownKeys(payload,['schema_version','territory','actions','content','documents','publication'])
    ||!approvedSchemas.has(payload.schema_version)||payload.territory!==expectedTerritory
    ||payload.content!==null||!Array.isArray(payload.documents)||payload.documents.length
    ||!Array.isArray(payload.actions)||!ownKeys(payload.publication,['published_at','action_count','map_published'])
    ||!publishedAt(payload.publication.published_at)||payload.publication.map_published!==false
    ||payload.publication.action_count!==baseline.actions.length||payload.actions.length!==baseline.actions.length)
    throw Error('Versión pública no compatible');
  const ids=new Set(baseline.actions.map(a=>a.id)), approved=new Map();
  const metricKeys=['id','status','achieved','progress'];
  const legacy=payload.schema_version===PUBLIC_LEGACY_SAFE_SCHEMA;
  const actionKeys=legacy?[...metricKeys,'name','line','indicator','goal','planned']:metricKeys;
  for(const a of payload.actions){
    if(!ownKeys(a,actionKeys)||!Number.isInteger(a.id)||!ids.has(a.id)||approved.has(a.id)
      ||!statuses.includes(a.status)||!validProgress(a.progress)||!Array.isArray(a.achieved)||a.achieved.length!==4
      ||!a.achieved.every(safeMetric)
      ||(legacy&&(!['name','line','indicator','goal'].every(k=>typeof a[k]==='string')||!Array.isArray(a.planned)||a.planned.length!==4||!a.planned.every(v=>typeof v==='string'||v===null))))
      throw Error('Registro público no compatible');
    const progress=a.status==='Sin seguimiento'||a.progress===null||a.progress===''?'':String(a.progress);
    const achieved=a.achieved.map(v=>v===null?'':String(v));
    approved.set(a.id,{status:a.status,progress,achieved});
  }
  return {...baseline,actions:baseline.actions.map(a=>({...a,...approved.get(a.id)})),publishedAt:payload.publication.published_at};
}
export async function approvedPublicSummary(baseline,territory,fetchJson,endpoint=PUBLIC_SUMMARY_API) {
  if(endpoint===null)return null;
  try{
    const url=new URL(endpoint);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Fuente no permitida');
    url.pathname='/health';
    const health=await fetchJson(url.toString());
    if(!ownKeys(health,['status','schema_version','preview'],['status','schema_version'])||health.status!=='ok'||!approvedSchemas.has(health.schema_version)||health.preview===true)throw Error('Worker no validado');
    url.pathname='/api/territory';url.searchParams.set('territory',territory);
    const payload=await fetchJson(url.toString());
    if(payload.schema_version!==health.schema_version)throw Error('Versión inconsistente');
    return mergePublicSummary(baseline,payload,territory);
  }catch{return null;}
}

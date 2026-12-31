'use strict';
/*
 * All refreshes run this guard before publish.
 * Usage: node scripts/catalog-workflow.cjs validate [baseline.json]
 *        node scripts/catalog-workflow.cjs merge /absolute/path/to/patch.json
 *        node scripts/catalog-workflow.cjs coverage /absolute/path/to/coverage-patch.json
 * A patch is an array of partial VIN-keyed records or {inventory:[...]}. No deletes.
 */
const fs = require('node:fs');
const cp = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname,'..');
const FILE = path.join(ROOT,'dist','catalog.json');
const {matches,isSold,isUnavailable,isLinkUncertain,stageLabel} = require(path.join(ROOT,'dist','app.js'));
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const key = x => String(x.vin||'').toUpperCase();
const date = x => /^\d{4}-\d{2}-\d{2}$/.test(x||'');
const actual = x => ['sold','unavailable','reserved'].includes(x.availability);
const newProof = (a,b) => date(b?.availabilityAudit?.checked) && b.availabilityAudit.checked >= (a?.availabilityAudit?.checked||'') &&
  b.availabilityAudit.state === 'relisted' && typeof b.availabilityAudit.evidence==='string' && b.availabilityAudit.evidence.length>20 &&
  b.availabilityAudit.source && /^https:\/\//.test(b.availabilityAudit.source);
function validate(d, baseline){
 assert(Array.isArray(d.inventory)&&Array.isArray(d.audit)&&d.coverage,'catalog and roster coverage required');
 const seen=new Set(), ids=new Set();
 for(const x of d.inventory){
  const vin=key(x); assert(/^[A-HJ-NPR-Z0-9]{17}$/.test(vin),'invalid VIN '+vin);assert(!seen.has(vin),'duplicate VIN '+vin);seen.add(vin);
  assert(typeof x.id==='string'&&x.id&&!ids.has(x.id),'unique saved-card ID required '+vin);ids.add(x.id);
  assert(typeof x.name==='string'&&x.name.trim()&&typeof x.dealer==='string'&&x.dealer.trim(),'missing seller/model '+vin);
  if(x.heatedSeats){assert(['advertised','not-equipped'].includes(x.heatedSeats.state)&&date(x.heatedSeats.checked)&&typeof x.heatedSeats.evidence==='string'&&x.heatedSeats.evidence.length>12,'dated heated-seat evidence required '+vin);}
  if(x.brokerRefusal){const b=x.brokerRefusal;assert(b.state==='seller-declines'&&date(b.checked)&&/^https:\/\//.test(b.source)&&typeof b.evidence==='string'&&b.evidence.length>12,'dated broker-refusal evidence required '+vin);}
  if(x.certification){assert(x.certification.state==='advertised'&&date(x.certification.checked)&&typeof x.certification.evidence==='string'&&x.certification.evidence.length>12,'dated certification evidence required '+vin);}
  assert(typeof x.price==='number'&&Number.isFinite(x.price)&&x.price>=0,'missing price '+vin);
  assert(x.miles===null||x.miles===undefined||Number.isFinite(x.miles)&&x.miles>=0,'invalid mileage '+vin);
  assert(/^https:\/\//.test(x.href),'source link required '+vin);
  assert(['none-shown','open','reported-open','unverified'].includes(x.recall),'invalid recall status '+vin);
  if(x.availabilityAudit){const a=x.availabilityAudit;assert(date(a.checked)&&a.evidence&&['indexed','inaccessible','redirected','unavailable','sold','reserved','relisted'].includes(a.state),'invalid availability evidence '+vin);}
  if(isSold(x)){assert(x.availabilityAudit?.state==='sold','sold requires an explicit dated notice '+vin);assert(x.stage!=='lead','sold cannot be a shopping lead '+vin);}
  // Prohibit private shopping fields in the public export.
  for(const k of Object.keys(x)) assert(!/^(personalBudget|homeZip|homeAddress|privateNotes|distanceFromHome|privateDistance|haulingEstimate|userId)$/i.test(k),'private field '+k);
 }
 if(baseline){
   for(const old of baseline.inventory){
    const cur=d.inventory.find(v=>key(v)===key(old));
    assert(cur,'old VIN must remain tracked '+old.vin);assert(cur.id===old.id,'saved-card ID must remain stable '+old.vin);
    if(isSold(old)&&!isSold(cur))assert(newProof(old,cur),'sold can reopen only with fresh exact relisting proof '+old.vin);
    if(old.recall==='open'&&cur.recall==='none-shown')assert(cur.recallProof&&cur.recallProof!==old.recallProof,'open recall cannot clear without changed proof '+old.vin);
   }
 }
 const rosterPath=path.join(ROOT,'dist','roster-crosswalk.json');if(fs.existsSync(rosterPath)){const entries=read(rosterPath).entries;assert.equal(entries.length,d.coverage.total,'roster crosswalk count must match official denominator');assert.equal(new Set(entries.map(x=>x.rosterId)).size,entries.length,'roster IDs must be unique');}
 const c=d.coverage;assert.equal(c.full+c.partial+c.service+c.unresolved+c.duplicates,c.total,'dealer coverage buckets must reconcile');assert.equal(c.logged,c.total);
 const f={stage:'all',route:'all',kind:'all',drive:'all',recall:'all',q:'',price:0,savedOnly:false,saved:new Set()};
 assert.equal(d.inventory.filter(x=>matches(x,f)).length,d.inventory.length,'default filter must retain all');
 assert.equal(d.inventory.filter(x=>matches(x,{...f,heatedSeats:'advertised'})).length,d.inventory.filter(x=>x.heatedSeats?.state==='advertised').length,'heated seat filter must match evidence');
 assert.equal(d.inventory.filter(x=>matches(x,{...f,certification:'cpo-ev'})).length,d.inventory.filter(x=>x.certification?.state==='advertised'&&x.powertrain==='EV').length,'CPO EV filter must match advertised evidence');
 assert.equal(d.inventory.filter(x=>matches(x,{...f,stage:'sold'})).length,d.inventory.filter(isSold).length,'Sold filter must match');
 assert(d.inventory.filter(x=>matches(x,{...f,stage:'shortlist'})).every(x=>!isSold(x)&&!isUnavailable(x)&&!isLinkUncertain(x)),'shortlist contains unavailable VIN');
 assert(d.inventory.filter(isSold).every(x=>stageLabel(x).startsWith('Sold')),'sold badge text missing');
 const phev=d.inventory.filter(x=>x.powertrain==='PHEV').length;
 assert.equal(d.inventory.filter(x=>matches(x,{...f,kind:'PHEV'})).length,phev,'PHEV count must match all tracked');
 return {tracked:d.inventory.length,sold:d.inventory.filter(isSold).length,unavailableOrReserved:d.inventory.filter(isUnavailable).length,linkUncertain:d.inventory.filter(x=>isLinkUncertain(x)&&!actual(x)).length,phev,full:c.full,partial:c.partial};
}
function merge(d,patch){
 const rows=Array.isArray(patch)?patch:patch.inventory;
 assert(Array.isArray(rows),'patch inventory array required');
 const map=new Map(d.inventory.map(x=>[key(x),x]));
 const patchSeen=new Set();
 for(const update of rows){
  const vin=key(update);assert(vin&&!patchSeen.has(vin),'duplicate or missing patch VIN '+vin);patchSeen.add(vin);
  const prev=map.get(vin);
  const cur={...prev,...update,vin,id:prev?.id||vin};
  if(prev&&isSold(prev)&&!isSold(cur))assert(newProof(prev,cur),'no fresh exact dealer relisting evidence '+vin);
  if(prev?.availabilityAudit&&!update.availabilityAudit)cur.availabilityAudit=prev.availabilityAudit;
  if(isSold(cur)||isUnavailable(cur)){cur.stage='watch'}
  if(!prev){cur.stage=cur.stage||'watch';cur.recall=cur.recall||'unverified'}
  map.set(vin,cur);
 }
 return {...d,inventory:[...map.values()]};
}
function coverage(d, changes){
 assert(Array.isArray(changes),'coverage patch array required');
 const result={...d,audit:d.audit.map(x=>({...x})),coverage:{...d.coverage}};
 const seen=new Set();
 for(const u of changes){
  const id=u.name+'|'+u.href;assert(!seen.has(id),'duplicate coverage change '+id);seen.add(id);
  const found=result.audit.filter(x=>x.name===u.name&&x.href===u.href);
  assert.equal(found.length,1,'exact audit row required '+id);
  const x=found[0];
  const allowed={'Partial review':['Full public inventory','Service-only'],'Unresolved':['Full public inventory','Partial review','Service-only','Outside scope']};
  assert(allowed[u.from]?.includes(u.to),'unsupported transition '+id);
  assert(date(u.checkedAt)&&typeof u.evidence==='string'&&u.evidence.length>50,'dated coverage evidence required '+id);
  assert(Number.isInteger(u.count)&&u.count>=0,'verified count required '+id);
  if(x.status===u.to)continue; // idempotent: repeated run is not a new upgrade
  assert.equal(x.status,u.from,'stale audit status '+id);
  Object.assign(x,{status:u.to,checkedAt:u.checkedAt,count:u.count,evidence:u.evidence});
  const bucket={'Partial review':'partial','Full public inventory':'full','Service-only':'service','Unresolved':'unresolved','Outside scope':'unresolved'};
  result.coverage[bucket[u.from]]--;result.coverage[bucket[u.to]]++;
  if(u.checkedAt>result.coverage.date)result.coverage.date=u.checkedAt;
 }
 return result;
}
if(require.main===module){
 const [cmd,arg]=process.argv.slice(2);
 if(cmd==='merge'){
  assert(arg,'patch JSON file required'); const old=read(FILE);const result=merge(old,read(arg));console.log(validate(result,old));
  const tmp=FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(result,null,2)+'\n');fs.renameSync(tmp,FILE);
 }else if(cmd==='coverage'){
  assert(arg,'coverage patch JSON required');const old=read(FILE);const result=coverage(old,read(arg));console.log(validate(result,old));
  const tmp=FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(result,null,2)+'\n');fs.renameSync(tmp,FILE);
 }else if(cmd==='validate'){
  let old=null;if(arg)old=read(arg);else try{old=JSON.parse(cp.execFileSync('git',['show','HEAD:dist/catalog.json'],{cwd:ROOT,encoding:'utf8',maxBuffer:10_000_000}));}catch{}
  console.log(validate(read(FILE),old));
 }else throw Error('Use validate [baseline.json] or merge patch.json');
}
module.exports={merge,validate,coverage};

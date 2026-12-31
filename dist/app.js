'use strict';
const isOpen = x => ['open','reported-open'].includes(x.recall);
const isSold = x => x.availability==='sold';
const isUnavailable = x => ['unavailable','reserved'].includes(x.availability);
const isLinkUncertain = x => ['redirected','inaccessible'].includes(x.availabilityAudit?.state);
// CARB manufacturer list checked 2026-12-30; current used participation, not approval.
const myFirstUsedMakes = new Set(['ford','honda','lucid','rivian','volvo']);
function incentiveMatch(x,id,year=new Date().getFullYear()){
 if(!id||id==='all')return true;
 if(isSold(x)||isUnavailable(x)||isOpen(x))return false;
 const vehiclePrice=x.vehiclePrice??x.price;
 if(id==='dcap')return ['EV','PHEV'].includes(x.powertrain)&&x.modelYear>=year-7&&x.miles!=null&&x.miles<=75000&&vehiclePrice<=45000;
 if(id==='ride')return x.powertrain==='EV'; // platform/model/driver/retailer still need verification
 if(id==='pge')return ['EV','PHEV'].includes(x.powertrain)&&vehiclePrice>=4000; // PHEV 8 kWh and individual rules still need verification
 if(id==='first'){
  const make=(x.name.match(/^\d{4}\s+(\S+)/)||[])[1]?.toLowerCase();
  return x.powertrain==='EV'&&x.certification?.state==='advertised'&&x.modelYear<=year-2&&myFirstUsedMakes.has(make)&&(vehiclePrice<=25000||['lucid','rivian'].includes(make));
 }
 return false;
}
function matches(x,f){
  const kind=x.kind||x.powertrain;
  const stage=f.stage||'all';
  const cert=f.certification||'all';
  const inStage=stage==='all'||(stage==='shortlist'&&x.stage==='lead'&&!isOpen(x)&&!isSold(x)&&!isUnavailable(x)&&!isLinkUncertain(x))||(stage==='open'&&isOpen(x))||(stage==='watch'&&!isSold(x)&&!isUnavailable(x)&&!isOpen(x)&&(x.stage==='watch'||isLinkUncertain(x)))||(stage==='sold'&&isSold(x))||(stage==='unavailable'&&isUnavailable(x))||(stage==='link-uncertain'&&isLinkUncertain(x)&&!isSold(x)&&!isUnavailable(x))||(stage==='above'&&x.stage==='above'&&!isOpen(x));
  const searchable=[x.name,x.vin,x.dealer,x.drive,x.powertrain].filter(Boolean).join(' ').toLowerCase();
  return incentiveMatch(x,f.incentive)&&(!f.heatedSeats||f.heatedSeats==='all'||(f.heatedSeats==='unknown'?!x.heatedSeats:x.heatedSeats?.state===f.heatedSeats))&&inStage&&(cert==='all'||(cert==='advertised'&&x.certification?.state==='advertised')||(cert==='cpo-ev'&&x.certification?.state==='advertised'&&x.powertrain==='EV')||(cert==='unknown'&&x.certification?.state!=='advertised'))&&(f.route==='all'||x.route===f.route)&&(f.kind==='all'||(f.kind==='EV'?x.powertrain==='EV'&&kind!=='truck':kind===f.kind))&&
    (f.drive==='all'||(f.drive==='awd'?['AWD','4WD'].includes(x.drive):['FWD','RWD'].includes(x.drive)))&&
    (f.recall==='all'||(f.recall==='open'?isOpen(x):x.recall===f.recall))&&
    (!f.q||f.q.toLowerCase().split(/\s+/).every(t=>searchable.includes(t)))&&
    (!f.price||x.price<=f.price)&&(!f.savedOnly||f.saved.has(x.id));
}
function order(a,b,k){
  const rank=x=>x.recall==='none-shown'?0:x.recall==='unverified'?1:2;
  if(k==='miles')return (a.miles??1e9)-(b.miles??1e9)||a.price-b.price;
  if(k==='newest')return (b.modelYear||0)-(a.modelYear||0)||a.price-b.price;
  if(k==='recall')return rank(a)-rank(b)||a.price-b.price;
  return a.price-b.price;
}
const price=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const number=new Intl.NumberFormat('en-US');
const recallLabel=x=>({'none-shown':'No open recalls shown','open':'Open recall','reported-open':'Reported open recall','unverified':'Recall not verified'})[x.recall]||'Recall not verified';
const stageLabel=x=>isSold(x)?'Sold · dealer reported':x.availability==='unavailable'?'Unavailable at seller':x.availability==='reserved'?'Reserved / pending':isOpen(x)?'Excluded until repaired':isLinkUncertain(x)?'Availability needs recheck':x.mileageExcluded?'Excluded: over DCAP mileage limit':x.stage==='above'?'Above DCAP program price limit':x.stage==='watch'?'Needs verification':'Shopping lead';
const routeLabel=x=>x.brokerRefusal?.state==='seller-declines'?'No confirmed DCAP route · seller declines brokers':x.route==='direct'?'Matched to the DCAP roster':x.route==='broker'?'Possible broker route':x.dealerEnrollmentPossible?'No confirmed DCAP route · dealer enrollment possible, not approved':'No confirmed DCAP route';
if(typeof module!=='undefined')module.exports={matches,incentiveMatch,order,isOpen,isSold,isUnavailable,isLinkUncertain,recallLabel,stageLabel,routeLabel};
if(typeof document!=='undefined'){
 const E=id=>document.getElementById(id);
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const web=u=>{try{const p=new URL(u);return p.protocol==='https:'?p.href:'#'}catch{return '#'}};
 const anchor=(label,href,cls)=>{const a=el('a',cls,label);a.href=web(href);a.target='_blank';a.rel='noopener noreferrer';return a};
 let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('ca-clean-car-picks')||'[]'))}catch{}
 let route='all', inventory=[],audit=[],auditLimit=25;
 const button=(t,cls)=>{const b=el('button',cls,t);b.type='button';return b;};
 function card(x){
   const article=el('article','card');const header=el('div','cardtop');
   const nm=el('h3',null,x.name);const p=el('strong',null,price.format(x.price));header.append(nm,p);if(isOpen(x)||isSold(x)||x.availability==='unavailable'){for(const dest of [nm,p]){const t=dest.textContent;dest.replaceChildren(el('s',null,t))}}
   const badges=el('div','badges');
   for(const [label,color] of [[x.drive,''],[x.kind==='truck'?'Electric truck':x.powertrain,''],[recallLabel(x),isOpen(x)?'bad':x.recall==='none-shown'?'good':''],[stageLabel(x),(isOpen(x)||isSold(x)||isUnavailable(x))?'bad':'']])badges.append(el('span','badge '+color,label));
   badges.append(el('span','badge',x.heatedSeats?.state==='advertised'?'Heated seats advertised':x.heatedSeats?.state==='not-equipped'?'No heated seats':'Heated seats not verified'));
   if(x.certification?.state==='advertised')badges.append(el('span','badge','CPO advertised'));
   const spec=typeof specLookup==='function'?specLookup(x):{};
   const specRow=el('div','specbadges');
   for(const [name,value] of [['Tow',spec.tow],['Battery',spec.battery],['Range',spec.range]]) {
      const cell=el('span','specbadge'+(value?'':' unknown'));
      cell.append(el('b',null,name),el('span',null,value||'Not verified'));
      specRow.append(cell);
   }
   const sub=el('p',null,(x.miles==null?'Mileage not verified':number.format(x.miles)+' mi')+' · '+routeLabel(x));
   const ds=el('details');ds.append(el('summary',null,'Show checks'));
   const vin=el('p');vin.append('VIN: ',el('code',null,x.vin||'Not published'));ds.append(vin);
   if(x.heatedSeats)ds.append(el('p',null,'Heated seats: '+x.heatedSeats.evidence+' Checked '+x.heatedSeats.checked+'.'));
   if(x.certification?.state==='advertised')ds.append(el('p',null,'Certification: '+x.certification.evidence+' Confirm OEM certification, current participating manufacturer, exact vehicle and funding before relying on MyFirstEV.'));
   if(x.checkedAt)ds.append(el('p',null,'Listing evidence checked: '+x.checkedAt+' (not a live stock guarantee).'));
   if(x.availabilityAudit){const a=x.availabilityAudit;ds.append(el('p',null,'Availability audit: '+a.checked+' · '+a.evidence+(a.crawl&&a.crawl!=='not available'?' Index freshness at check: '+a.crawl+'.':'')));}
   if(isSold(x)||x.availability==='unavailable')ds.append(el('p',null,'Price retained for historical reference, not an active offer.'));
   if(x.recallProof)ds.append(el('p',null,x.recallProof));
   if(spec.towNote)ds.append(el('p',null,spec.towNote));
   if(spec.sources?.length){
     ds.append(el('p',null,'Battery and range are original specifications, not current battery health. Plug-in hybrid range is electric-only.')); 
     const line=el('p',null,'U.S. spec sources: ');
     spec.sources.forEach((src,i)=>{if(i)line.append(' · ');line.append(anchor(String(i+1),src));});
     ds.append(line);
   }
   ds.append(el('p',null,x.route==='broker'?(x.note||'Estimated broker fees, seller and acceptance need confirmation.'):'Cash price, stock, title and grant approval need confirmation.'));
   if(x.note&&x.route!=='broker')ds.append(el('p',null,x.note));
   if(x.tow!=null)ds.append(el('p',null,x.tow===0?'This U.S. model is not rated for trailer towing.':number.format(x.tow)+' lb with trailer brakes per the U.S. model manual. Confirm equipment on this vehicle.'));
   if(x.towEquipment)ds.append(el('p',null,x.towEquipment));
   const actions=el('div','actions');const save=button(saved.has(x.id)?'Saved':'Save','plain');
   save.setAttribute('aria-pressed',String(saved.has(x.id)));save.setAttribute('aria-label','Save or remove '+x.name);
   save.addEventListener('click',()=>{if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);try{localStorage.setItem('ca-clean-car-picks',JSON.stringify([...saved]))}catch{}if(E('savedOnly').checked)render();else{save.textContent=saved.has(x.id)?'Saved':'Save';save.setAttribute('aria-pressed',String(saved.has(x.id)));renderCompare();}});
   actions.append(anchor(isSold(x)?'View historical listing':x.availability==='unavailable'?'View original seller link':'View listing',x.href),save);article.append(header,badges,specRow,sub,ds,actions);return article;
 }
 function renderCompare(){
   const box=E('compareBar'), rows=inventory.filter(x=>saved.has(x.id));
   box.hidden=!E('savedOnly').checked||rows.length===0;
   E('compareGrid').replaceChildren(...rows.slice(0,6).map(x=>{const z=el('article');z.append(el('h3',null,x.name),el('p',null,price.format(x.price)+' · '+x.drive+' · '+(x.miles==null?'Mileage not verified':number.format(x.miles)+' mi')),el('p',null,recallLabel(x)),el('p',null,stageLabel(x)));return z;}));
 }
 function render(){
   const f={route,kind:E('kind').value,drive:E('drive').value,stage:E('stage').value,certification:E('certification').value,incentive:E('incentive').value,heatedSeats:E('heatedSeats').value,recall:E('recall').value,q:E('q').value.trim(),price:Number(E('price').value),savedOnly:E('savedOnly').checked,saved};
   const rows=inventory.filter(x=>matches(x,f)).sort((a,b)=>order(a,b,E('sort').value));
   E('cards').replaceChildren(...rows.map(card));
   const scope=inventory.filter(x=>matches(x,{...f,stage:'all',recall:'all'}));
   E('resultCount').textContent=rows.length+' of '+scope.length+' matching the selected route, vehicle type and price';
   const messages={dcap:'DCAP: vehicle age, mileage and price screen only; dealer, title, inspection, recall clearance and counselor approval remain separate.',first:'MyFirstEV: advertised CPO, used-participating manufacturer, age and price screen. OEM certification, exact model, dealer funding and first-time buyer status must be confirmed.',ride:'RIDE: battery-electric candidates only. Confirm exact platform eligibility, qualifying driver, CA seller and approved RIDE dealer for point-of-sale.',pge:'PG&E: used BEV or PHEV and minimum price screen. Verify qualifying vehicle (PHEV at least 8 kWh), income, electric service and application deadlines.'};
   E('incentiveNote').textContent=messages[f.incentive]||'No incentive deducted from advertised prices. Each program has separate applicant and vehicle rules.';
   E('filterNote').textContent=f.stage==='all'?'Showing all tracked statuses, including dealer-reported sold vehicles, unavailable listings, open recalls and listings still being verified.':'A status filter is active. Choose Every tracked listing to see all '+scope.length+' cars matching the other filters.';E('empty').hidden=rows.length!==0;renderCompare();
 }
 function renderAudit(){
   const q=E('dealerQ').value.trim().toLowerCase(),st=E('dealerStatus').value;
   const list=audit.filter(x=>(!q||x.name.toLowerCase().includes(q))&&(st==='All'||x.status===st));
   E('auditList').replaceChildren(...list.slice(0,auditLimit).map(x=>{const z=el('div','auditrow');z.setAttribute('role','listitem');z.append(anchor(x.name,x.href),el('span',null,x.status+(x.count!=null?' · '+x.count+' published listings':'')+(x.checkedAt?' · '+x.checkedAt:'')));return z;}));
   E('dealerCount').textContent='Showing '+Math.min(auditLimit,list.length)+' of '+list.length+' published branch rows';E('moreAudit').hidden=list.length<=auditLimit;
 }
 function setRoute(r){route=r;document.querySelectorAll('[data-route]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.route===r)));render();}
 fetch('./catalog.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{
   inventory=d.inventory;audit=d.audit;
   const checked=inventory.filter(x=>x.availabilityAudit), recent=checked.map(x=>x.availabilityAudit.checked).sort().at(-1);
   E('availabilitySummary').textContent=checked.length?checked.length+' of '+inventory.length+' tracked links audited • '+inventory.filter(isSold).length+' dealer-reported sold • '+inventory.filter(isUnavailable).length+' unavailable or reserved • '+inventory.filter(x=>isLinkUncertain(x)&&!isSold(x)&&!isUnavailable(x)).length+' links need rechecking · Latest audit '+recent+'. Other listings are not confirmed in stock.':'Availability is not guaranteed; confirm with seller.';
   const c=d.coverage, pct=(100*c.full/c.total).toFixed(1), bar=E('coverageBar');
   E('coveragePct').textContent=pct+'%';E('coverageLabel').textContent=number.format(c.full)+' of '+number.format(c.total)+' printed roster entries have complete public inventory reviews · '+number.format(c.logged)+' roster entries logged · '+c.date;
   bar.setAttribute('aria-valuenow',String(c.full));bar.setAttribute('aria-valuemax',String(c.total));bar.setAttribute('aria-valuetext',c.full+' full public inventory reviews; '+c.partial+' partial; '+c.logged+' roster entries logged');
   [c.full,c.partial,c.unresolved+(c.service||0),c.duplicates||0].forEach((v,i)=>bar.children[i].style.width=(v*100/c.total)+'%');
   const key=[c.full+' complete public inventory reviews',c.partial+' partial',...(c.service?[c.service+' verified service-only']:[]),c.unresolved+' unresolved or out of scope',c.duplicates?c.duplicates+' duplicate or alias records':c.total-c.logged+' not yet logged'];E('coverageKey').replaceChildren(...key.map(x=>el('li',null,x)));
   document.querySelectorAll('[data-route]').forEach(x=>x.addEventListener('click',()=>setRoute(x.dataset.route)));
   E('filters').addEventListener('input',e=>{if(e.target.id==='recall'&&E('recall').value==='open')E('stage').value='open';else if(e.target.id==='recall'&&E('stage').value==='open')E('stage').value='all';render();});
   E('cpoShortcut').addEventListener('click',()=>{E('certification').value='cpo-ev';E('incentive').value='all';E('stage').value='all';render();});
   document.querySelectorAll('[data-incentive]').forEach(a=>a.addEventListener('click',()=>{E('incentive').value=a.dataset.incentive;E('certification').value='all';E('stage').value='all';render();}));
   E('filters').addEventListener('submit',e=>e.preventDefault());E('filters').addEventListener('reset',()=>setTimeout(()=>setRoute('all'),0));
   E('dealerQ').addEventListener('input',()=>{auditLimit=25;renderAudit()});E('dealerStatus').addEventListener('input',()=>{auditLimit=25;renderAudit()});E('moreAudit').addEventListener('click',()=>{auditLimit+=25;renderAudit()});const params=new URLSearchParams(location.search);if(params.get('status')==='all')E('stage').value='all';setRoute(['direct','broker'].includes(params.get('route'))?params.get('route'):'all');renderAudit();
 }).catch(()=>{E('resultCount').textContent='Catalog could not load. Reload to try again.';E('coverageLabel').textContent='Coverage unavailable.'});
}

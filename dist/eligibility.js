'use strict';
const SOURCES={
 dcap:'https://drivingcleanca.org/about-us/dcap-eligibility/',
 district:'https://drivingcleanca.org/dcap-rollout-schedule/',
 first:'https://ww2.arb.ca.gov/myfirstev/about',
 brands:'https://ww2.arb.ca.gov/myfirstev-participating-manufacturers',
 pge:'https://evrebates.pge.com/program-requirements',
 income:'https://evrebates.pge.com/income-limits',
 ride:'https://rideca.org/eligibility'
};
const titles={dcap:'Driving Clean Assistance Program',first:'MyFirstEV',pge:'PG&E Pre-Owned EV Rebate',ride:'Rideshare Incentives for Driving Electric (RIDE)'};
const labels={maybe:'Potentially eligible',confirm:'Confirm these details',no:'Doesn’t meet the screened rules',closed:'New no-scrap applications closed',redirect:'Check your regional program',next:'Potential match after purchase'};
function eligibility(x){
 const out=[];
 const make=(id,status,reasons,href)=>({id,title:titles[id],status,label:labels[status],reasons,href:href||SOURCES[id]});
 const yes=(k)=>x[k]==='yes',no=(k)=>x[k]==='no',unknown=(k)=>!x[k];
 const bought=x.timing==='recent'||x.timing==='late';
 // DCAP terms need pre-purchase approval. An existing approval is not a new application.
 const dcapHard=[];
 if(no('ca'))dcapHard.push('DCAP requires California residency.');
 if(no('adult'))dcapHard.push('DCAP requires applicants to be at least 18.');
 if(no('dcincome'))dcapHard.push('You indicated your household does not meet the DCAP income threshold.');
 if(yes('dcprevious'))dcapHard.push('Prior CARB incentive participation or a prior household DCAP award can disqualify you. If this is MyFirstEV on the same proposed deal, ask your counselor about stacking before signing.');
 if(bought&&no('dcapproval'))dcapHard.push('A new DCAP grant cannot be applied retroactively. Applications and vehicle approval must be handled before purchase or lease.');
 if(x.vehicle==='other'||no('dcvehicle'))dcapHard.push('The replacement must satisfy DCAP’s powertrain, seller, price and vehicle rules.');
 if(dcapHard.length)out.push(make('dcap','no',dcapHard));
 else if(yes('dcapproval'))out.push(make('dcap','confirm',['Use your current counselor and award letter. Confirm the exact VIN, selling branch, approval timing and award deadline.']));
 else if(bought)out.push(make('dcap','confirm',['Confirm that the grant and exact vehicle were approved before purchase. If not, DCAP is not retroactive.']));
 else if(no('scrap'))out.push(make('dcap','closed',['No qualifying scrap vehicle indicated. DCAP’s statewide no-scrap Financing Assistance pathway is closed to new applications.']));
 else if(yes('regional')&&yes('scrap'))out.push(make('dcap','redirect',['Your address is served by a separate Clean Cars 4 All program. Use the official regional rules and apply before buying.'],SOURCES.district));
 else {
  const gaps=[];
  if(!yes('ca')||!yes('adult'))gaps.push('Confirm California residence and age 18 or older.');
  if(!yes('dcincome'))gaps.push('Check combined household income against the official table. Ask about an exact threshold boundary.');
  if(!no('dcprevious'))gaps.push('Confirm prior CARB incentive and household DCAP history.');
  if(!yes('scrap')||!no('regional'))gaps.push('Verify the scrap vehicle and look up the air district that serves your address.');
  if(!yes('dcvehicle')||unknown('vehicle')||unknown('timing'))gaps.push('Confirm that you have not bought yet and that the exact replacement, selling branch and deal are approved.');
  out.push(make('dcap',gaps.length?'confirm':'maybe',gaps.length?gaps:['Your answers fit the basic scrap-and-replace screen. Apply before paying or signing, and wait for approval.']));
 }
 const firstHard=[];
 if(no('ca'))firstHard.push('MyFirstEV requires California residency and in-state delivery and registration.');
 if(yes('firstprevious'))firstHard.push('Prior title or registration on a qualifying zero-emission vehicle generally disqualifies you, even if it was out of state.');
 if(yes('firstused'))firstHard.push('MyFirstEV is available once per person.');
 if(bought)firstHard.push('You cannot claim this after purchase or lease; it must be applied at the point of sale.');
 if(['phev8','phevsmall','phev','other'].includes(x.vehicle))firstHard.push('Plug-in hybrids and other non-ZEVs do not qualify.');
 if(no('firstdeal'))firstHard.push('The exact deal must be confirmed by a participating automaker and seller. Another vehicle or seller may qualify.');
 if(firstHard.length)out.push(make('first','no',firstHard));
 else{
   const gaps=[];
   if(!yes('ca'))gaps.push('Confirm California residency and that the vehicle will be delivered and registered in California.');
   if(!no('firstprevious')||!no('firstused'))gaps.push('Confirm your prior title/registration and prior rebate history. A financing-only co-signer is not the same as a titled owner.');
   if(unknown('timing')||unknown('vehicle')||unknown('condition'))gaps.push('Confirm the transaction has not happened and choose a new or used qualifying battery EV or hydrogen fuel-cell vehicle.');
   if(!yes('firstdeal'))gaps.push('Ask the manufacturer or dealer to verify the exact vehicle, price, age, qualifying OEM certification if used, and available funds.');
   out.push(make('first',gaps.length?'confirm':'maybe',gaps.length?gaps:['Your answers fit the basic first-ZEV screen. Confirm the discount is on the contract at sale and the vehicle will be delivered and registered in California.']));
 }
 const pgeHard=[];
 if(no('ca'))pgeHard.push('The applicant must register the vehicle in California.');
 if(no('electric'))pgeHard.push('PG&E residential electric service at the registration address is required. Gas-only does not count.');
 if(no('pgeincome'))pgeHard.push('The income-qualified rebate requires either qualifying enrollment or meeting the local household income limit.');
 if(yes('pgedependent'))pgeHard.push('Tax dependents and trust-registered vehicles are excluded.');
 if(x.condition==='new')pgeHard.push('This PG&E rebate is for pre-owned vehicles only.');
 if(['phevsmall','fcev','other'].includes(x.vehicle))pgeHard.push('The rebate requires a used battery EV or a plug-in hybrid with at least 8 kWh; hydrogen vehicles do not qualify.');
 if(x.timing==='late')pgeHard.push('A complete application must be submitted within 90 days of the qualifying purchase or lease.');
 if(no('pgedeal'))pgeHard.push('Review the official terms for registration, transaction price, retention or lease term, and previous rebate limits.');
 if(pgeHard.length)out.push(make('pge','no',pgeHard));
 else{
   const gaps=[];
   if(!yes('ca')||!yes('electric'))gaps.push('Confirm PG&E residential electric service and California registration at that same address.');
   if(!yes('pgeincome'))gaps.push('Check the official benefit list or the county and tax-household income table.');
   if(!no('pgedependent')||!yes('pgedeal'))gaps.push('Confirm no tax dependency or trust registration and verify the vehicle, minimum price, registration, retention and prior rebates.');
   if(x.condition!=='used'||!['bev','phev8'].includes(x.vehicle))gaps.push('Confirm a pre-owned battery EV or plug-in hybrid with at least 8 kWh.');
   if(unknown('timing'))gaps.push('Confirm the purchase or lease date to check the 90-day application window.');
   const reasons=gaps.length?gaps:x.timing==='before'?['Your planned purchase fits this preliminary screen. Apply only after the qualifying transaction, within 90 days.']:['Your responses fit the basic screen. Submit a complete application and your documents before day 90; funding and approval are not guaranteed.'];
   const amount=x.vehicle==='bev'?'Potential rebate: $4,000 for a qualifying used battery EV.':x.vehicle==='phev8'?(x.pgesubmission==='before'?'Potential PHEV rebate: $4,000 for eligible completed applications submitted before February 17, 2027.':x.pgesubmission==='after'?'Potential PHEV rebate: $2,000 for eligible completed applications submitted on or after February 17, 2027.':'Potential PHEV rebate: $4,000 before February 17, 2027, or $2,000 on or after that date, based on completed submission.'):'Qualifying used BEV: $4,000. Qualifying used PHEV: $4,000 before February 17, 2027; $2,000 on or after, based on completed submission.';
   reasons.push(amount,'A submission requires the completed form, supporting documents and confirmation email; submit within 90 days of purchase or lease and within 60 days of starting the application if earlier. No amount is guaranteed.');
   out.push(make('pge',gaps.length?'confirm':x.timing==='before'?'next':'maybe',reasons));
 }
 const rideHard=[];
 if(no('ca'))rideHard.push('RIDE requires qualifying California residency and registration. Check the military exception if it applies.');
 if(no('ridetrips'))rideHard.push('At least 4,500 qualifying California-origin passenger trips on Uber, Lyft or HopSkipDrive in the preceding 12 full months are required.');
 if(no('rideindividual'))rideHard.push('RIDE requires the qualifying individual driver, not a business or nonprofit, to be named on the purchase or lease and registration. Confirm any trust arrangement with RIDE.');
 if(no('rideincome'))rideHard.push('RIDE requires household income at or below 400% of the federal poverty level or participation in an accepted program.');
 if(yes('ridecurrent'))rideHard.push('Drivers who already own and use a zero-emission vehicle on a participating platform do not qualify for the upfront vehicle incentive.');
 if(x.vehicle&&!['bev','fcev'].includes(x.vehicle))rideHard.push('Only battery-electric or hydrogen fuel-cell vehicles qualify. Plug-in hybrids do not.');
 if(no('ridedeal'))rideHard.push('This deal does not meet RIDE’s vehicle, licensed seller, registration or 36-month rules.');
 if(x.timing==='late'||(bought&&no('ridedate')))rideHard.push('Apply within 30 days of purchase or lease. The transaction must be on or after November 2, 2026.');
 if(rideHard.length)out.push(make('ride','no',rideHard));
 else{
  const gaps=[];
  if(!yes('ca'))gaps.push('Confirm California residency and registration.');
  if(!yes('ridetrips'))gaps.push('Check for at least 4,500 qualifying passenger trips starting in California in the prior 12 full months.');
  if(!yes('rideindividual'))gaps.push('Confirm the individual qualifying driver will apply and be named on the purchase or lease and California vehicle registration; verify any trust arrangement directly with RIDE.');
  if(!yes('rideincome'))gaps.push('Check the official income or benefit rules.');
  if(!no('ridecurrent'))gaps.push('Confirm whether you already own and use a zero-emission vehicle on a participating platform.');
  if(!['bev','fcev'].includes(x.vehicle)||!yes('ridedeal'))gaps.push('Confirm the vehicle, seller, platform rules and 36-month ownership or lease requirement.');
  if(!x.timing||(bought&&!yes('ridedate')))gaps.push('For a completed purchase or lease, confirm the 30-day deadline and November 2, 2026 start date.');
  out.push(make('ride',gaps.length?'confirm':'maybe',gaps.length?gaps:[bought?'Apply through RIDE within 30 days of purchase or lease.':'Prequalify before committing. For a point-of-sale incentive, use a RIDE-participating dealer after approval.']));
 }
 return out;
}
if(typeof module!=='undefined')module.exports={eligibility};
if(typeof document!=='undefined'){
 const form=document.getElementById('eligibilityForm'), results=document.getElementById('results');
 const el=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t)n.textContent=t;return n;};
 form.querySelectorAll('[data-yn]').forEach(sel=>{for(const [value,text] of [['','Not sure'],['yes','Yes'],['no','No']]){const opt=el('option',null,text);opt.value=value;sel.appendChild(opt);}});
 form.addEventListener('submit',ev=>{ev.preventDefault();const answers=Object.fromEntries(new FormData(form));const cards=eligibility(answers).map(r=>{
   const z=el('article');const list=el('ul','result-reasons');for(const reason of r.reasons)list.append(el('li',null,reason));const a=el('a',null,'Check official requirements');a.href=r.href;a.target='_blank';a.rel='noopener noreferrer';z.append(el('h3',null,r.title),el('span','result-disposition '+r.status,r.label),list,a);return z;
 });results.replaceChildren(...cards);results.hidden=false;results.focus();});
 form.addEventListener('reset',()=>{results.replaceChildren();results.hidden=true;});
}

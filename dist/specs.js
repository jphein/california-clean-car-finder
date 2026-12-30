'use strict';
const specSource={"leaf23":"https://usa.nissannews.com/en-US/releases/2023-nissan-leaf-press-kit","leaf24":"https://usa.nissannews.com/en-US/releases/2024-nissan-leaf-press-kit","leaf25":"https://usa.nissannews.com/en-US/releases/2025-nissan-leaf-press-kit","leaf20":"https://www.fueleconomy.gov/feg/pdfs/guides/FEG2020.pdf#page=42","ariya23":"https://usa.nissannews.com/en-US/releases/2023-nissan-ariya-press-kit","ariya24":"https://usa.nissannews.com/en-US/releases/2024-nissan-ariya-press-kit","ariya25":"https://usa.nissannews.com/en-US/releases/2025-ariya-press-kit","polePack":"https://www.polestar.com/dato-assets/11286/1622120601-specifications-ps2-us.pdf","pole22":"https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=44449","poleTow":"https://www.polestar.com/us/manual/polestar-2/2022/article/70803363999aeee6c0a801517e138813/","sub":"https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2023/solterra/MY23_Solterra_Brochure.pdf#page=11","sub24":"https://www.subaru.com/vehicle-info/articles/2023-vs-2024-solterra","subTow":"https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2023/solterra/MY23_Solterra_Accessories_Brochure.pdf#page=10","bolt":"https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2021/feb/0214-boltev-bolteuv-specifications.html","boltTow":"https://www.chevrolet.com/ownercenter/content/dam/gmownercenter/gmna/dynamic/manuals/2022/chevrolet/bolt-ev/2022-chevrolet-bolt-ev-owners-manual.pdf#page=216","i3":"https://www.press.bmwgroup.com/usa/article/attachment/T0285420EN_US/430486#page=1","pro24":"https://hondanews.com/en-US/releases/release-666c3c7cdec3ddc036feddcbc201801e-2024-honda-prologue-specifications-features","pro25":"https://hondanews.com/en-US/releases/release-28556cec8c60d45354dbdd1404019b30-2025-honda-prologue-specifications-features","pro26":"https://hondanews.com/en-US/releases/release-e5d30c25af38c0c6604e43e79c015883-2026-honda-prologue-specifications-features","l22":"https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2022/specs/F-150_Lightning_Tech_Specs.pdf","l23":"https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2023/specs/2023-Ford-F-150-Lightning-Technical-Specifications.pdf","l24":"https://www.ford.com/content/dam/brand_ford/en_us/brand/towing/pdf/2024-Ford-F-150-Towing-Guide-V3.pdf","yTow":"https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/GUID-F5C80FF5-8DE3-4750-8BAF-0DCC0CFA0C5C.html","m3Tow":"https://shop.tesla.com/product/model-3-tow-package"};
const specLookup=function(x){
 const s={},u=new Set();const n=(x.name||'').split(' · ')[0].toLowerCase(),y=Number(x.modelYear||n.match(/\b20[1-3][0-9]\b/)?.[0]),v=(x.vin||'').toUpperCase(),d=(x.drive||'').toUpperCase();
 const aw=['AWD','4WD'].includes(d),fw=d==='FWD',rw=d==='RWD';
 const pack=(val,src)=>{if(val!=null){s.battery=val;u.add(src);}};
 const ep=(val,src)=>{if(val!=null){s.range=typeof val==='number'?val+' mi EPA':val;u.add(src);}};
 const tow=(val,src,note)=>{if(val!=null){s.tow=typeof val==='number'?val.toLocaleString('en-US')+' lb max':val;u.add(src);if(note)s.towNote=note;}};
 const us='Confirm on this vehicle: hitch, wiring, payload, trailer brakes and the owner’s manual. Rating is not proof the hardware is installed.';
 if(/\bleaf\b/.test(n)&&[2020,2023,2024,2025].includes(y)){
   const h=y===2020?'leaf20':y===2023?'leaf23':y===2024?'leaf24':'leaf25';
   if(/sv\s*\+|sv\s+plus/.test(n)&&y>=2023){pack('60 kWh',specSource[h]);ep(212,specSource[h]);}
   else if(/leaf\s+s\b/.test(n)&&y>=2023||y===2020&&/leaf\s+sv\b/.test(n)&&!/plus|\+/.test(n)){pack('40 kWh',specSource[h]);ep(149,specSource[h]);}
 }
 if(/\bariya\b/.test(n)&&[2023,2024,2025].includes(y)){
    const a=specSource['ariya'+String(y).slice(-2)];const m=n.match(/(engage|venture|evolve|empower|platinum|premiere)(\+| plus)?/);const plus=m?.[2]!=null;
    if(m){
      if(m[1]==='engage'&&!plus){pack('63 kWh usable',a);if(aw||fw)ep(aw?205:216,a);}
      else if(plus||m[1]==='premiere'){pack('87 kWh usable',a);if(aw)ep(m[1]==='platinum'?null:272,a);if(fw&&m[1]==='venture')ep(304,a);if(fw&&['empower','evolve'].includes(m[1]))ep(289,a);}
    } 
    if(aw)tow(1500,a,us);else if(fw)tow('Not rated',a);
 }
 if(/\bsolterra\b/.test(n)&&[2023,2024].includes(y)){
    const s0=y===2023?specSource.sub:specSource.sub24;
    pack('72.8 kWh',s0);if(/premium/.test(n))ep(228,s0);else if(/limited|touring/.test(n))ep(222,s0);
    if(y===2023)tow('Not rated',specSource.subTow,'The rear accessory mount is not a towing hitch.');
 }
 if(/\bbolt\b/.test(n)&&[2022,2023].includes(y)){
    pack('65 kWh',specSource.bolt);ep(/euv/.test(n)?247:259,specSource.bolt);
    if(!/euv/.test(n)&&y===2022)tow('Not rated',specSource.boltTow);
 }
 if(/\bprologue\b/.test(n)&&[2024,2025,2026].includes(y)){
   const a=specSource['pro'+String(y).slice(-2)];
   pack('85 kWh',a);tow(1500,a,us);
   if(/elite/.test(n)&&aw)ep(y===2024?273:283,a);
   else if(/touring|\bex\b/.test(n)){if(fw)ep(y===2024?296:308,a);else if(aw)ep(y===2024?281:294,a);}
 }
 if(/\bbmw i3\b/.test(n)&&y===2021&&!/rex|range extender/i.test(n)&&(/120ah|120 ah/.test(n)||v==='WBY8P2C01M7K07188')){pack('42.2 kWh gross',specSource.i3);ep(153,specSource.i3);}
 if(/\bpolestar 2\b/.test(n)&&y===2022){
   pack('78 kWh',specSource.polePack);if(aw||n.includes('dual motor'))ep(249,specSource.pole22);
   tow('2,000 lb braked',specSource.poleTow,'1,650 lb unbraked; 200 lb tongue weight. '+us);
 }
 if(/lightning/.test(n)&&[2022,2023,2024].includes(y)){
   const a=specSource['l'+String(y).slice(-2)],std=['1FTVW1EL8NWG15672','1FTVW1EL1PWG25978','1FTVW1EL9NWG09248','1FTVW1EL4PWG49627','1FTVW1EL6PWG54215'].includes(v)||/standard range/.test(n),ext=/extended range/.test(n)||/platinum/.test(n);
   if(std){pack('98 kWh usable',a);if(y<2024)ep(y===2022?230:240,a);tow('5,000 lb base',a,'Up to 7,700 lb only with factory Max Trailer Tow. 9.6 kW Pro Power is a separate option. '+us);}
   else if(ext){pack('131 kWh usable',a);if(y<2024)ep(/platinum/.test(n)?300:320,a);tow('Confirm tow package',a,'Extended-range maximum depends on trim and Max Trailer Tow. '+us);}
   else {tow('Confirm pack & package',a,'Ford rates different configurations separately. The Pro Power outlet option is not the Max Trailer Tow package.');}
 }
 if(/\bmodel y\b/.test(n)&&y>=2020&&y<=2024)tow('Up to 3,500 lb equipped',specSource.yTow,'Tesla tow package required. Check wheels, payload and seating limits. '+us);
 if(/\bmodel 3\b/.test(n)&&y===2024&&!/performance/.test(n)&&(aw||rw))tow('Up to 2,200 lb equipped',specSource.m3Tow,'Supported 2024+ production cars only, with Tesla tow package and braked trailer. Confirm VIN and OEM limits.');

 if (/\bsolterra\b/.test(n)&&y===2024&&/premium/.test(n))ep(227,'https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2024/2024_Solterra_Brochure_042424.pdf#page=11');
 if (/\bpolestar 2\b/.test(n)&&[2022,2023,2024].includes(y)){
   const u0='https://www.polestar.com/us/manual/polestar-2/'+y+'/article/70803363999aeee6c0a801517e138813/';
   const p3='https://www.fueleconomy.gov/FEG/pdfs/guides/FEG2023.pdf#page=41',p4='https://www.fueleconomy.gov/feg/pdfs/guides/feg2024.pdf#page=46';
   const dual=aw||/dual motor/.test(n),single=fw||rw||/single motor/.test(n);
   if(y===2022&&single)ep(270,'https://www.fueleconomy.gov/FEG/pdfs/guides/FEG2022.pdf#page=41');
   if(y===2023){pack('78 kWh total','https://www.polestar.com/dato-assets/11286//1732276748-polestar-2_lca_report_my23-my25_final_2024-11-19.pdf#page=20');if(dual)ep(/bst/.test(n)?247:260,p3);else if(single)ep(270,p3);}
   if(y===2024){const s4='https://www.polestar.com/us/manual/polestar-2/2024/article/7e3e6472bfc4d4edc0a801511a8737f9/';if(dual){pack('78 kWh total',s4);ep(/performance/.test(n)?247:'266–276 mi EPA by wheel',p4);}else if(single){pack('82 kWh total',s4);ep('307–320 mi EPA by wheel',p4);}}
   tow('2,000 lb braked',u0,'1,650 lb unbraked; 200 lb tongue weight. '+us);
 }
 if(/\bioniq[\s-]*5\b/.test(n)&&[2023,2024,2025].includes(y)&&!/\b5\s*n\b/.test(n)){
   const a=y===2023?'https://www.hyundaiusa.com/us/en/test/webops/backup-vlps/rte-360/ioniq-51':y===2024?'https://ownersmanual.hyundai.com/full_webhelp/NE1/2024/en_US/ide8a4afd41e0.html':'https://aws-sweb.hyundaiusa.com/us/en/vehicles/2025-ioniq-5';
   const lr=/\bsel\b|\blimited\b|\bxrt\b|long.range/.test(n)||aw, sr=/standard.range/.test(n);
   if(sr){pack(y===2025?'63 kWh':'58 kWh',a);ep(y===2025?245:220,y===2024?'https://www.hyundaiusa.com/us/en/ev-lineup':a);}
   else if(lr){pack(y===2025?'84 kWh':'77.4 kWh',a);if(rw||aw){let z=y===2023?(aw?266:303):y===2024?(aw?260:303):rw?318:/\bxrt\b/.test(n)?259:/\blimited\b/.test(n)?269:290;ep(z,y===2024?'https://www.hyundaiusa.com/us/en/ev-lineup':a);}}
 }
 if(/\bioniq[\s-]*6\b/.test(n)&&y===2024){
    const a='https://www.hyundaiusa.com/us/en/vehicles/2024-ioniq-6';
    if(/standard.range/.test(n)&&rw)ep(240,a);
    else if((/\bsel\b|\blimited\b/.test(n))&&(rw||aw))ep(aw?270:305,a);
    else if(/\bse\b|long.range/.test(n)&&(aw||/long.range/.test(n)&&rw))ep(aw?316:361,a);
 }
 if(/\bioniq[\s-]*9\b/.test(n)&&y===2026){
    const a='https://www.hyundaiusa.com/us/en/vehicles/ioniq-9/se';pack('110.3 kWh',a);
    if(rw&&/\bs\b/.test(n))ep(335,a);else if(aw&&/\bse(l)?\b/.test(n))ep(320,a);else if(aw&&/limited|calligraphy|design/.test(n))ep(311,a);
 }
 if(/\bbz4x\b/.test(n)&&[2023,2024].includes(y)){
   const a=y===2023?'https://pressroom.toyota.com/the-future-is-now-toyota-launches-all-new-bz4x-suv-battery-electric-vehicle/':'https://pressroom.toyota.com/2024-toyota-bz4x-engineered-for-electrifying-exhilaration/';
   if(/\bxle\b/.test(n)&&(fw||aw))ep(aw?228:252,a);if(/\blimited\b/.test(n)&&(fw||aw))ep(aw?222:236,a);
   if(y===2024)tow('Not recommended','https://cdn.dealereprocess.org/cdn/servicemanuals/toyota/2024-bz4x.pdf#page=231');
 }
 if(/\brav4 prime\b/.test(n)&&[2022,2023,2024].includes(y)){
   if(y===2024)pack('18.1 kWh','https://pressroom.toyota.com/plug-and-play-with-the-2024-rav4-prime/');
   ep('42 mi electric EPA',y===2022?'https://pressroom.toyota.com/vehicle/2022-toyota-rav4/':'https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47230');
 }
 if(y===2023&&/tucson.*plug.in/.test(n))ep('33 mi electric EPA','https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=46251');
 if(y===2023&&/santa fe.*plug.in/.test(n))ep('31 mi electric EPA','https://fueleconomy.gov/feg/pdfs/guides/FEG2023.pdf#page=49');
 if(y===2023&&/wrangler.*4xe/.test(n))ep('21 mi electric EPA','https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=46252');
 if(/\bblazer ev\b/.test(n)&&[2024,2025,2026].includes(y)){
   const a=y===2025?'https://www.chevrolet.com/content/chevrolet/na/us/en/index/electric/previous-year/2025-blazer-ev.html':y===2024?'https://www.chevrolet.com/electric/previous-year/blazer-ev':'https://www.fueleconomy.gov/feg/PowerSearch.do?action=make&make=Chevrolet&srchtyp=yearMake&year=2026';
   const ss=/\bss\b/.test(n),lt=/\blt\b|\brs\b/.test(n);
   if(y===2024&&lt){if(aw)ep(279,a);if(rw&&/\brs\b/.test(n))ep(324,a);}
   if(y===2025){if(ss){pack('102 kWh',a);ep(303,a);tow(3500,a,us);}else if(lt){pack(rw&&/\brs\b/.test(n)?'102 kWh':'85 kWh',a);if(fw||aw||rw)ep(fw?312:aw?283:334,a);}}
   if(y===2026&&ss)ep(302,a);else if(y===2026&&lt&&aw)ep(283,a);else if(y===2026&&lt&&fw)ep('283–312 mi EPA by wheel',a);
   if(lt&&aw||lt&&fw&&y>=2025)tow(1500,y===2026?'https://www.chevrolet.com/content/dam/chevrolet/na/us/english/index/trucks/trailering-and-towing/news/chevrolet-trailering-guide-three.pdf#page=42':a,us);
   if(y<=2025&&rw&&/\brs\b/.test(n))tow(3500,a,us);
 }

 if (/\bev6\b/.test(n)&&[2023,2024,2025].includes(y)){
 const a='https://www.kiamedia.com/us/en/models/ev6/'+y+'/specifications';
 const gt=/\bgt\b(?![- ]?line)/.test(n),gl=/gt[- ]?line/.test(n),w=/wind/.test(n),light=/light/.test(n),lr=/long.range/.test(n)||w||gt||gl||aw&&light;
 if(lr){pack(y===2025?'84 kWh':'77.4 kWh',a);tow(y===2025?2700:2300,a,'Braked trailer, proper equipment. '+us);if(aw)ep(y===2025?(gt?231:gl?270:295):(gt?(y===2023?206:218):gl?252:282),a);else if(rw)ep(y===2025?319:310,a);}
 else if(light&&rw&&y!==2023&&!/long.range/.test(n)&&/standard.range|58 kwh|63 kwh/.test(n)){pack(y===2025?'63 kWh':'58 kWh',a);ep(y===2025?237:232,a);}
 }
 if (/\bniro ev\b/.test(n)&&[2023,2024].includes(y)&&fw){const a='https://www.kiamedia.com/us/en/models/niro-ev/'+y+'/specifications';pack('64.8 kWh',a);ep(253,a);}
 if (/\bequinox ev\b/.test(n)&&[2024,2025,2026].includes(y)){
  const a='https://www.chevrolet.com/electric/equinox-ev',a2='https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48695&id=48696';
  if(y===2026)pack('85 kWh',a);
  if(fw)ep(319,a);if(aw)ep(y===2024?285:y===2025?307:'288–307 mi EPA by charger',a2);
  if(aw||fw)tow(1500,a,'When properly factory-equipped. '+us);
 }
 if (/\bmach[- ]?e\b/.test(n)&&[2021,2022,2023,2024].includes(y)){
  const p={2021:'https://media.ford.com/content/dam/fordmedia/North%20America/US/product/2021/mach-e/Mach-E%20Tech%20Specs.pdf',2022:'https://media.ford.com/content/dam/fordmedia/North%20America/US/product/2022/mach-e/pdf/22MACH_E_Tech_Specs.pdf',2023:'https://media.ford.com/content/dam/fordmedia/North%20America/US/2023/05/02/2023%20Mustang%20Mach-E%20Tech%20Specs.pdf',2024:'https://media.ford.com/content/dam/fordmedia/North%20America/US/2024/04/09/2024%20Mustang%20Mach-E%20Tech%20Specs.pdf'}[y];
  const gt=/\bgt\b/.test(n), rally=/rally/.test(n),er=/extended.range/.test(n)||gt||rally||v==='3FMTK3SU0MMA08848',sr=/standard.range/.test(n);
  if(er)pack(y===2021?'88 kWh usable':'91 kWh usable',p);else if(sr&&y!==2023)pack(({2021:68,2022:70,2024:72})[y]+' kWh usable',p);
  if(y===2021){if(gt)ep(/performance/.test(n)?260:270,p);else if(er&&(aw||rw))ep(aw?270:300,p);else if(sr&&(aw||rw))ep(aw?211:230,p);}
  if(y===2024){if(gt||rally)ep(rally?265:280,p);else if(er&&(aw||rw))ep(aw?300:320,p);else if(sr&&(aw||rw))ep(aw?230:250,p);}
 }
 if(y===2024&&/\bmodel 3\b/.test(n)){
   const a='https://www.fueleconomy.gov/feg/PowerSearch.do?action=noform&baseModel=Model+3&make=Tesla&pageno=1&srchtyp=ymm&year1=2024&year2=2024';
   if(/performance/.test(n))ep(303,a);else if(/long.range/.test(n)&&(aw||rw))ep(aw?341:363,a);else if(rw&&/standard|base/.test(n))ep(272,a);
 }
 if(y===2024&&/\bmodel y\b/.test(n)){
   const a='https://www.fueleconomy.gov/feg/PowerSearch.do?action=noform&baseModel=Model+Y&make=Tesla&srchtyp=ymm&year1=2024&year2=2024';
   if(/performance/.test(n))ep(279,a);else if(/long.range/.test(n)&&(aw||rw))ep(aw?'308–310 mi EPA by variant':320,a);else if(rw&&/standard|base/.test(n))ep(260,a);
 }
 if (/\bbolt\b/.test(n)&&[2020,2021].includes(y)&&!/euv/.test(n))ep(259,'https://www.fueleconomy.gov/feg/pdfs/guides/FEG'+y+'.pdf');

 if(/\bid\.?\s*4\b/.test(n)&&y>=2021&&y<=2024){
  const epSrc=y===2021?'https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43557&id=43558&id=44725&id=44726':'https://www.fueleconomy.gov/feg/PowerSearch.do?action=noform&baseModel=ID.4&make=Volkswagen&srchtyp=ymm&year1='+y+'&year2='+y;
  const s23='https://di-uploads-development.s3.us-east-1.amazonaws.com/capistranovolkswagen/uploads/2023/09/MY2023_Retail_Order_Guide_US_ID.4.pdf',s24='https://di-uploads-pod16.s3.us-east-1.amazonaws.com/emichvw/uploads/2024/07/VW-MY24-RETAIL-Price-and-Order-Guide-for-ID.4-2024.pdf',src=y===2024?s24:s23;
  const pro=/pro/.test(n),proS=/pro\s*s/.test(n),short=/\bstandard\b/.test(n)||/\bid\.?\s*4\s+s\b/.test(n)&&!pro;
  if(y>=2023){if(pro||aw){pack('82 kWh gross',src);if(aw||rw)ep(y===2023?(aw?255:275):(aw?263:291),epSrc);}else if(short&&rw){pack('62 kWh gross',src);ep(y===2023?209:206,epSrc);}if(aw)tow(2700,src,'Braked trailer with factory hitch; verify installed equipment. '+us);}
  else if(aw||rw){if(y===2021&&pro)ep(aw?(proS?240:249):(proS?250:260),epSrc);if(y===2022&&pro)ep(aw?(proS?245:251):(proS?262:280),epSrc);}
 }
 if(/\bmach[- ]?e\b/.test(n)&&y===2024)tow('Not approved','https://www.fordservicecontent.com/Ford_Content/vdirsnet/OwnerManual/Home/Content?ProcUid=G2148368&Uid=G2148365&buildtype=web&countryCode=USA&div=f&languageCode=en&moidRef=G2128764&userMarket=USA&vFilteringEnabled=True&variantid=9547');
 if(/\bmach[- ]?e\b/.test(n)&&y===2022&&aw&&/extended.range/.test(n))ep(277,'https://fueleconomy.gov/feg/Find.do?action=sbs&id=45139');
 return {...s,sources:[...u]};
};
if(typeof module!=='undefined') module.exports=specLookup;


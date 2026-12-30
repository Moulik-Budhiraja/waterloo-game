// From source: node tools/things/banking-and-cards/sites.mjs [--check]
// Reconcile evidence.json into the game's branches and machines, and crosswalk.json with a decision per row.
import assert from 'node:assert/strict'
import fs from 'node:fs'

const here='tools/things/banking-and-cards/',out='public/assets/things/banking-and-cards/coverage.json'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const evidence=read(here+'evidence.json'),town=read('public/assets/population.json'),campus=read('public/assets/campus.json')
const seen='2026-12-24'
const urls={
  CIBC:'https://locations.cibc.com/search/on/waterloo and /kitchener, pages 1 to 5',BMO:'https://branches.bmo.com/on/waterloo/ and /kitchener/',
  RBC:'https://maps.rbcroyalbank.com, one page per branch number','National Bank':'https://locator.nbc.ca/on/kitchener and /waterloo',
  Exchange:'https://locator.nbc.ca/on/kitchener and /waterloo, The Exchange machines',Kindred:'https://pages.kindredcu.com/kitchener-branch, /waterloo-branch and /head-office',
  YNCU:'https://www.yncu.com/locations',Libro:'https://www.libro.ca/locations'}
const none='their own locator could not be read'

// Each operator and its kind, by a stable issuer key. Aliases follow this order once and then stay.
const issuers={
  'fi-0001':['BMO','bank'],'fi-0002':['Scotiabank','bank'],'fi-0003':['RBC','bank'],'fi-0004':['TD','bank'],'fi-0006':['National Bank','bank'],
  'fi-0010':['CIBC','bank'],'fi-0320':['PC Financial','bank'],'fi-0340':['ICICI Bank','bank'],'fi-0608':['Alterna Bank','bank'],
  'fi-0828-kindred':['Kindred','credit-union'],'fi-0828-libro':['Libro','credit-union'],'fi-0828-wfcu':['WFCU','credit-union'],
  'fi-0828-yncu':['YNCU','credit-union'],'fi-0837':['Meridian','credit-union'],
  'op-atm-plus':['ATM Plus','private'],'op-exchange':['The Exchange','private'],'op-hasty-mart':['Hasty Mart','private'],'op-unidentified':['operator not recorded','private']}
const stems='Bellfoundry Clayfield Thresher Buttonwood Elmspoke Kilnhouse Ironleaf Spindler Stonecourse Wheatmill Cedarloom Fairgrove Sandwheel Acornhill Maplecourt'.split(' ').concat('Old Weir')
const fixed={'fi-0010':['laurel-ledger','Laurel Ledger Bank'],'fi-0828-kindred':['millwright','Millwright Credit Union']}
const old=fs.existsSync(here+'crosswalk.json')?read(here+'crosswalk.json').aliases:{}
const aliases={...old}
for(const k of Object.keys(issuers).sort())if(!aliases[k]){
  const n=Object.keys(aliases).filter(x=>!fixed[x]).length,stem=n<stems.length?stems[n]:'Old Weir '+(n+1)
  const name=stem+{bank:' Bank','credit-union':' Credit Union',private:' Cash'}[issuers[k][1]]
  aliases[k]=fixed[k]?{id:fixed[k][0],name:fixed[k][1]}:{id:name.toLowerCase().replaceAll(' ','-'),name}
}
const issuer=Object.fromEntries(Object.entries(issuers).map(([k,[name]])=>[name,k]))

// 'Mo-We,Fr 09:30-17:00; Th 09:30-18:00' as minutes for Sunday to Saturday.
const days=['Su','Mo','Tu','We','Th','Fr','Sa']
function week(text){
  const rows=Array(7).fill(null)
  for(const part of text.split(';').map(s=>s.trim())){
    const m=part.match(/^([A-Za-z,\- ]+?) (off|(\d\d):(\d\d)-(\d\d):(\d\d))$/)
    assert(m,part)
    for(const r of m[1].replaceAll(' ','').split(',').filter(r=>r!=='PH')){
      const [a,b=a]=r.split('-').map(d=>days.indexOf(d))
      assert(a>=0&&b>=0,r)
      for(let d=a;;d=(d+1)%7){rows[d]=m[2]==='off'?null:[m[3]*60+ +m[4],m[5]*60+ +m[6]];if(d===b)break}
    }
  }
  return rows
}
const weekday='Mo-Fr 09:00-17:00',long='Mo-We 09:30-17:00; Th-Fr 09:30-18:00; Sa 09:30-16:00',five='Mo-Fr 09:30-17:00'
const evening='Mo-We 09:30-17:00; Th 09:30-20:00; Fr 09:30-18:00; Sa 09:00-16:00'

/** Branches with a customer entrance. The map key gives a place, the directory pattern finds that branch's routing rows.
    A machine count comes from the operator's page, or is one where only a positive flag or listing exists. */
const branches=[
  // key, operator, address, directory pattern, machines, published hours, extra
  ['node/1666625112','CIBC','200 University Avenue West',/200 UNIVERSITY AVE W/,3,five,{id:'laurel-slc',why:'the three machines and counter already built in the Student Life Centre'}],
  ['way/150152313','CIBC','27 King Street North',/27 King Street North/,1,long,{id:'laurel-king-erb'}],
  ['node/5082623245','Kindred','50 Kent Avenue, suite 101',/50 Kent/,1,null,{id:'millwright-kent',always:true}],
  ['way/237176856','Kindred','53 Bridgeport Road East',/53 Bridgeport/,1,null,{always:true}],
  ['node/1566651690','CIBC','315 Lincoln Road',/315 Lincoln/,1,long,{cashless:true}],
  ['node/2577399004','CIBC','450 Columbia Street West, unit 22',/450 Columbia St\. W/,1,null],
  ['way/165513424','CIBC','550 King Street North',/550 King St N/,1,long],
  ['node/1940853263','CIBC','245 Strasburg Road, unit C',/Laurentian Power Centre/,1,long,{joins:['node/1940853284']}],
  ['node/2027435610','CIBC','385 Frederick Street',/385 Frederick/,1,'Mo-We,Fr 09:30-17:00; Th 09:30-18:00'],
  ['node/8784361314','CIBC','1 King Street East',/King & Queen Banking Centre/,1,five],
  ['way/156688301','CIBC','1020 Ottawa Street North',/1020 Ottawa St\. N/,1,null],
  ['way/170767670','CIBC','1188 Fischer-Hallman Road',/1188 Fischer/,1,long,{cashless:true}],
  ['way/172999868','CIBC','120 The Boardwalk',/120 The Boardwalk/,1,null],
  ['node/1359984244','BMO','200 Northfield Drive West, unit 4',/200 Northfield/,1,null],
  ['node/1579556362','BMO','90 Weber Street North',/90 Weber/,1,null],
  ['way/133952654','BMO','255 King Street North',/255 King St/,1,null],
  ['way/148608720','BMO','3 King Street South',/^3 King St/,1,null],
  ['way/160546123','BMO','664 Erb Street West',/664 Erb/,1,null],
  ['node/2627790508','BMO','875 Highland Road West',/875 HIGHLAND/i,1,null],
  ['node/3018833340','BMO','1375 Weber Street East',/1375 Weber/,1,null],
  ['node/11920261045','BMO','345 King Street West, unit 101',/345 KING/,1,null,{joins:['node/11920261046']}],
  ['way/67792886','BMO','1074 King Street East',/1074 King/,1,null],
  ['way/175817999','BMO','795 Ottawa Street South',/795 Ottawa/,1,null],
  ['way/1585162328','BMO','1270 Fischer-Hallman Road, building E',/1270 FISCHER/,1,null],
  ['node/2528562135','RBC','585 Weber Street North',/^Northfield & Weber Branch/,3,evening],
  ['way/118662118','RBC','248 King Street North',/King & University Branch/,2,evening,{joins:['node/1334076851']}],
  ['way/149825129','RBC','70-74 King Street South',/Uptown Waterloo Branch/,2,five],
  ['way/160546127','RBC','652 Erb Street West, unit B13',/^Waterloo-Erb/,2,evening],
  ['node/10279009679','RBC','180 King Street West',/Main Br-Kitchener/,2,five],
  ['node/7129316543','RBC','715 Fischer-Hallman Road',/715 Fischer/,3,evening],
  ['node/12785031444','RBC','1950 Fischer-Hallman Road, unit 309',/meeting place/,2,evening],
  ['way/156688549','RBC','1020 Ottawa Street North',/^Ottawa & River Br,/,2,evening],
  ['way/173000088','RBC','235 Ira Needles Boulevard, unit E',/235 Ira/,3,five],
  ['way/173002154','RBC','413 Highland Road West',/413 Highland/,2,evening],
  ['way/1290108410','RBC','2960 Kingsway Drive, unit Y008',/FAIRVIEW PARK MALL/,2,evening],
  ['node/308706797','TD','460 Erb Street West',/460 Erb/,1,null,{joins:['node/308706710']}],
  ['node/503064485','TD','15 King Street South',/^Uptown Waterloo, 15 King/,1,null],
  ['node/503071948','TD','550 King Street North',/Waterloo Conestoga/,1,null],
  ['way/51243955','TD','576 Weber Street North',/^Weber ST NORTH/,0,null],
  ['way/118411065','TD','68 University Avenue East',/68 University/,1,null],
  ['way/154388528','TD','450 Columbia Street West',/450 Columbia St W, Waterloo$/,1,null],
  ['way/198708315','TD','320 The Boardwalk',/320 The Boardwalk/,0,null],
  ['node/1676193018','TD','875 Highland Road West',/^Kitchener Highland Hills/,1,null],
  ['node/11052825289','TD','123 Pioneer Drive, suite 1',/123 Pioneer/,1,null],
  ['node/11920457648','TD','272 Highland Road West',/272 Highland/,0,null],
  ['node/12888935548','TD','1005 Ottawa Street North',/^Kitchener Stanley Park/,1,null,{joins:['node/12922031901'],hours:'node/12922031901'}],
  ['way/138176070','TD','381 King Street West',/^KING & FRANCIS, 381 KING ST W, Kitchener$/,0,null],
  ['way/256066748','TD','1187 Fischer-Hallman Road, unit 200',/1187 Fischer/,0,null],
  ['way/429471387','TD','4233 King Street East',/4233 King/,1,null],
  ['way/513339341','TD','10 Manitou Drive, unit C1',/^FAIRWAY PLAZA, 10 MANITOU DRIVE #C1, Kitchener$/,1,null],
  ['node/503048819','Scotiabank','115 King Street South, unit 90',/UNIT 90/,1,null],
  ['node/503071945','Scotiabank','569 King Street North',/569 KING/,0,null],
  ['way/172999524','Scotiabank','420 The Boardwalk',/420 The Boardwalk/,1,null],
  ['way/251863710','Scotiabank','14 Fischer-Hallman Road North',/14 FISCHER/,1,null],
  ['node/1838344481','Scotiabank','491 Highland Road West',/491 HIGHLAND/,1,null],
  ['node/2685112552','Scotiabank','1144 Courtland Avenue East',/1144 Courtland/,0,null],
  ['node/12785031442','Scotiabank','1950 Fischer-Hallman Road, unit 401',/Huron Park/,1,null],
  ['way/138592111','Scotiabank','64 King Street West',/^King & Ontario/,1,null],
  ['node/987396398','National Bank','851 Fischer-Hallman Road',/^851 Fischer/,0,null],
  ['node/12623507255','ICICI Bank','750 Westmount Road East',/750 WESTMOUNT/,1,null],
  ['node/1667710013','Libro','55 Northfield Drive East',/55 Northfield/,1,null],
  ['node/2620480682','Libro','420 Erb Street West, unit 1',/420 Erb/,1,null],
  ['node/2098921313','Libro','165 King Street West, unit 101',/165 KING/,1,null],
  ['node/7129316542','Libro','1170 Fischer-Hallman Road, unit 100',/1170 Fischer/,1,null],
  ['node/8019802047','Meridian','440 Erb Street West, unit B-5',/440 ERB/,1,null],
  ['node/7198086966','WFCU','4289 King Street East',/4289 KING/,1,null],
  ['node/14393892934','YNCU','168 King Street South, unit 101',null,1,null],
  ['node/1791777315','YNCU','1334 Weber Street East',null,1,null],
  ['way/177925583','YNCU','685 Fischer-Hallman Road',null,1,null],
  // On an operator's own page or list but not on the map.
  [null,'RBC','75 University Avenue West',/LAURIER UNIVERSITY/,1,five,{id:'site-75-university',city:'Waterloo',cashless:true}],
  [null,'National Bank','50 Sportsworld Crossing Road, unit E1-01A',/CWB 00862/,1,'We 11:00-14:00',{id:'site-50-sportsworld',city:'Kitchener',why:'cash service only on Wednesdays, as published'}],
  [null,'WFCU','340 Hagey Boulevard',/340 Hagey/,1,null,{id:'site-340-hagey',city:'Waterloo'}],
  [null,'Scotiabank','606 Laurelwood Drive, unit 300',/606 LAURELWOOD/,0,null,{id:'site-606-laurelwood',city:'Waterloo',why:'a third-party branch list still shows it open and the directory has not merged it'}]
]
const official={CIBC:1,BMO:1,RBC:1,'National Bank':1,Kindred:1,YNCU:1,Libro:1}

/** Separate machines on the map, with the operator page that confirms or corrects each. */
const machines={
  'node/1584710926':['CIBC','200 University Avenue West, Davis Centre',{id:'laurel-davis',why:'listed by its operator, separate from the Student Life Centre branch'}],
  'node/12993621804':['CIBC','247 King Street North'],'node/3064276507':['CIBC','1105 King Street East'],
  'node/9061185783':['CIBC','100 The Boardwalk',{why:'the operator of record changed: the network lists this shop machine'}],
  'node/9885832665':['CIBC','2960 Kingsway Drive',{why:'the operator of record changed: the network lists this shop machine'}],
  'node/14337367114':['BMO','600 Laurelwood Drive'],'node/12845248027':['BMO','421 Greenbrook Drive'],
  'node/2035768671':['RBC'],'node/5366459525':['TD'],'node/5367507052':['Scotiabank'],'node/11928875304':['ATM Plus'],
  'node/13038190134':['operator not recorded'],'node/481314695':['Hasty Mart'],'node/3018833343':['PC Financial'],'node/8720258280':['TD'],
  'node/9389676842':['Alterna Bank'],'node/9885832658':['Alterna Bank'],'node/9885832664':['YNCU'],'node/10869574319':['operator not recorded'],
  'node/11802341375':['operator not recorded'],'node/14152750221':['TD']}
const dropped={
  'node/6283688462':'its operator lists every machine in this area and not this one','node/3317173665':'its operator lists every machine in this area and not this one',
  'node/1884309930':'the 18 December directory has no branch of this bank here and nothing newer shows one',
  'node/11961617723':'a corporate office without retail cash service',
  'node/503048787':'its operator now gives 180 King Street West for this branch, which has its own map row'}
/** Machines on an operator's own list that the map lacks. */
const listed=[
  ...['1400 Ottawa Street South','720 Victoria Street South','780 Highland Road West','1201 Fischer-Hallman Road','3011 King Street East','2480 Homer Watson Boulevard'].map(a=>['CIBC','Kitchener',a]),
  ...['70 Bridgeport Road East','335 Farmers Market Road'].map(a=>['CIBC','Waterloo',a]),
  ...['504 Lancaster Street','4574 King Street East','4195 King Street','274 Highland Road West'].map(a=>['BMO','Kitchener',a]),
  ...['242 King Street North','170 University Avenue West','360 Phillip Street','94 Bridgeport Road','640 Parkside Drive'].map(a=>['BMO','Waterloo',a]),
  ...['40 Pioneer Drive','540 Westforest Trail','655 Strasburg Road','1606 Battler Road','366 Victoria Street North'].map(a=>['The Exchange','Kitchener',a]),
  ['The Exchange','Waterloo','500 King Street North']]

const world=r=>[Math.round((r.lon+80.542)*80920*100)/100,Math.round((43.47-r.lat)*111110*100)/100]
const rows=new Map(evidence.map.rows.map(r=>[r.key,r])),mapped=[],entries=[],sites=[],used=new Set()
const sid=key=>key.replace('node/','n').replace('way/','w').replace('relation/','r')
const decide=(source,row,decision,resolution,site)=>entries.push({source,row,decision,...(site?{site}:{}),resolution})
const about=op=>official[op]&&urls[op]?`${urls[op]}, read ${seen}`:op==='The Exchange'?`${urls.Exchange}, read ${seen}`:`map evidence, because ${none}`

for(const [key,op,address,pattern,count,published,q={}] of branches){
  const r=key&&rows.get(key),city=q.city??r.city,id=q.id??sid(key)
  if(key){
    assert(r?.kind==='bank',key);assert(!used.has(key));used.add(key)
  }
  const text=published??(q.hours?rows.get(q.hours).hours:r?.hours),schedule=week((text??weekday).replace('Th,Fr','Th-Fr').replaceAll(', Th',';Th').replaceAll(', Sa',';Sa').replace(', Su off',';Su off').replace('Mo-We, Fr','Mo-We,Fr').replace(', Th 09',';Th 09'))
  sites.push({id,issuer:issuer[op],city,address,at:r?world(r):null,counter:!q.cashless,machines:count,hours:schedule,always:!!q.always,
    hoursFrom:published?about(op):text?'map evidence':'chosen weekday window, none published'})
  if(key)decide('map',key,'branch',[q.why,q.cashless&&'advice office whose cash comes only from the machine',`evidence: ${about(op)}`,
    count?r.atm==='yes'||count>1||official[op]?'':'one machine beside it on the map':'no evidence of a machine'].filter(Boolean).join('; '),id)
  for(const k of q.joins??[]){
    assert(rows.get(k)?.kind==='atm');used.add(k)
    decide('map',k,'merged',`the machine of the ${address} branch, within ${Math.ceil(Math.hypot(...world(rows.get(k)).map((v,i)=>v-world(r)[i])))} m of its counter`,id)
  }
  if(pattern)for(const d of evidence.directory.rows)if(d.operator===op&&pattern.test(d.text)&&d.text.includes(city)&&!d.text.includes('(closed or merged')){
    if(mapped.includes(d.row))continue
    mapped.push(d.row);decide('directory',d.row,'matched','routing row of this branch',id)
  }
}
for(const [key,[op,address,q={}]] of Object.entries(machines)){
  const r=rows.get(key);assert(r?.kind==='atm'&&!r.bitcoin,key);assert(!used.has(key));used.add(key)
  const id=q.id??sid(key),confirmed=address!==undefined
  sites.push({id,issuer:issuer[op],city:r.city,address:address??r.address??'No street address recorded',at:world(r),counter:false,machines:1,hours:null,always:false})
  decide('map',key,'machine',[q.why,confirmed?`evidence: ${about(op)}`:`verified by map evidence only${official[op]?'':', because '+none}`,...(confirmed?[]:['cash withdrawal only'])].filter(Boolean).join('; '),id)
}
for(const [op,city,address] of listed){
  const id='site-'+address.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-')
  sites.push({id,issuer:issuer[op],city,address,at:null,counter:false,machines:1,hours:null,always:false})
  decide('locator',address+', '+city,'machine',`missing from the map; evidence: ${about(op)}`,id)
}
for(const r of rows.values())if(!used.has(r.key)){
  assert(r.bitcoin||dropped[r.key],r.key)
  decide('map',r.key,'excluded',r.bitcoin?'a bitcoin machine with no confirmed debit withdrawal':dropped[r.key])
}
// Every directory row that is not a branch says why.
const reasons=[
  [/\(closed or merged/,'a routing row the directory itself places under another branch'],
  [/CSM|Chargeback|RT-|-RT-|Info Techn|SB GREATER|CRG|CR SOL|DVP|Human Resources|BUS OFFICE|Real Estate|PCS PB|Comml|COMMERCIAL|Commercial Lending|Relationship GP|Agent Services|Std Loan/i,'administration, lending or processing, without a public cash counter'],
  [/Private Bank|Scotia Trust/i,'private banking by appointment, without a public cash counter'],
  [/500 King St N/,'an online bank head office; the machine there is listed under its own network'],
  [/136 King St South/,'the bank left Canada in 2024 and its branches closed'],
  [/1265 Strasburg|Administrative/i,'head office: its own page says no branch service and no machine'],
  [/38 Executive/,'an office that the credit union does not list as a branch'],
  [/50 Kent Lane/,'a second routing row for the Kent Avenue branch','millwright-kent'],
  [/CWB KITCHENER/,'the same office as the Sportsworld branch after the banks merged','site-50-sportsworld'],
  [/BRANCH 0|KITCHENER-WATERLOO, 851/i,'another routing row for the Fischer-Hallman branch','n987396398'],
  [/900 Fairway|299 DOON|355 Victoria|136 KING STREET SOUTH|50 Westmount/i,'no current page on the operator\'s own site, unlike its open branches'],
  [/720 Westmount/,'not on the operator\'s own Kitchener page'],
  [/247 KING|366 KING|373 BRIDGE|139 UNION/i,'unconfirmed: no map evidence, not in a third-party branch list, and '+none]]
for(const d of evidence.directory.rows)if(!mapped.includes(d.row)){
  const why=reasons.find(([p])=>p.test(d.text))
  assert(why,d.operator+' '+d.row+' '+d.text)
  decide('directory',d.row,why[2]?'matched':'excluded',why[1],why[2])
}
assert.equal(entries.filter(e=>e.source==='map').length,evidence.map.rows.length)
assert.equal(entries.filter(e=>e.source==='directory').length,evidence.directory.rows.length)
assert.equal(new Set(entries.map(e=>e.source+e.row)).size,entries.length)
assert.equal(new Set(sites.map(s=>s.id)).size,sites.length)
sites.sort((a,b)=>a.id<b.id?-1:1)

// Everyone banks at the nearest counter of their class. Unknown homes use the first stable branch.
const net=k=>aliases[k].id,kind=s=>issuers[s.issuer][1]
const homes=new Map(campus.blocks.map(b=>[b.id,[0,1].map(i=>b.p.reduce((s,p)=>s+p[i],0)/b.p.length)]))
const household=new Map(town.households.map(h=>[h.id,h])),nearest={}
assert(town.people.every((p,i)=>p.id==='p'+String(i+1).padStart(4,'0')))
for(const p of town.people){
  const home=homes.get(household.get(p.household).home)
  if(!home)continue
  const list=sites.filter(s=>s.counter&&s.at&&kind(s)===(Number(p.id.slice(1))%5?'bank':'credit-union'))
  nearest[p.id]=list.map(s=>[(s.at[0]-home[0])**2+(s.at[1]-home[1])**2,s.id]).sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1))[0][1]
}
const live=new Set(sites.map(s=>s.issuer))
const coverage={revision:1,
  networks:Object.keys(aliases).filter(k=>live.has(k)).map(k=>({...aliases[k],kind:issuers[k][1]})),
  sites:sites.map(({id,issuer,city,address,counter,machines,hours,always})=>({id,network:net(issuer),city,address,...(counter?{counter}:{}),
    ...(machines?{machines}:{}),...(hours?{hours}:{}),...(always?{always}:{})})),
  // The banks' own pages give these dates for the coming holidays.
  holidays:['2026-12-25','2026-12-26','2026-12-28','2027-01-01'],
  ages:town.people.map(p=>p.age),nearest}
const c=(f)=>sites.filter(f).length,tally=(rows,f)=>rows.reduce((n,r)=>(n[f(r)]=(n[f(r)]??0)+1,n),{})
const people=town.people.map(p=>p.age),count=(a,b)=>people.filter(n=>n>=a&&n<b).length,unions=town.people.filter(p=>Number(p.id.slice(1))%5===0)
const mapRows=evidence.map.rows,flag=(city)=>mapRows.filter(r=>r.city===city&&r.kind==='bank'&&r.atm==='yes').length
const totals={
  map:Object.fromEntries(['Waterloo','Kitchener'].map(city=>[city,{banks:mapRows.filter(r=>r.city===city&&r.kind==='bank').length,
    machines:mapRows.filter(r=>r.city===city&&r.kind==='atm').length,bitcoin:mapRows.filter(r=>r.city===city&&r.bitcoin).length,flags:flag(city)}])),
  directory:tally(evidence.directory.rows,r=>r.row.split('/').slice(0,2).join(' ')),
  decisions:Object.fromEntries(['map','directory','locator'].map(s=>[s,tally(entries.filter(e=>e.source===s),e=>e.decision)])),
  final:Object.fromEntries(['Waterloo','Kitchener'].map(city=>[city,{branches:c(s=>s.city===city&&(s.counter||s.hours)),counters:c(s=>s.city===city&&s.counter),
    machines:sites.filter(s=>s.city===city).reduce((n,s)=>n+s.machines,0)}])),
  institutions:Object.fromEntries(coverage.networks.map(n=>[n.name,{counters:coverage.sites.filter(s=>s.network===n.id&&s.counter).length,
    machines:coverage.sites.filter(s=>s.network===n.id).reduce((k,s)=>k+(s.machines??0),0)}])),
  people:{residents:people.length,under13:count(0,13),from13to17:count(13,18),adults:count(18,999),creditUnion:unions.length,creditUnionAdults:unions.filter(p=>p.age>=18).length,
    deposits:2*(people.length+1),debit:count(13,999)+1,credit:count(18,999)+1}}
const files={[out]:JSON.stringify(coverage)+'\n',
  [here+'crosswalk.json']:JSON.stringify({read:seen,sources:{map:evidence.map.source,directory:evidence.directory.source,...urls},aliases,totals,entries},null,1)+'\n'}
for(const [f,text] of Object.entries(files)){
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(f,'utf8'),text,f+' is out of date')
  else{fs.mkdirSync(f.slice(0,f.lastIndexOf('/')),{recursive:true});fs.writeFileSync(f,text)}
}
// No real name reaches the game.
assert(!/BMO|Scotia|RBC|Royal|CIBC|Imperial|Kindred|Libro|YNCU|Meridian|ICICI|Alterna|Manulife|Exchange|\bTD\b|PC Fin/i.test(files[out]))
console.log(JSON.stringify(totals,null,1))

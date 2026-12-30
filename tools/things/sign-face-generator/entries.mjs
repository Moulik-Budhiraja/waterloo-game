import streetNames from './street-names.json' with {type:'json'}
import {panels} from './panels.mjs'
// These are catalogue specimens, never a claim that a sign is installed at the QA mount.
export const sources={
  waterloo:{url:'https://www.waterloo.ca/media/ohlgzmwi/600-signage.pdf',page:3,date:'2023-05',accessed:'2026-12-19',observed:'undated',
    sha256:'4096d948a63be1fd83926a2bbfd8ba01015f4636a960056a2eccd59c90385fcb'},
  ontario:{url:'https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-5-Regulatory-Signs-Dec-2021-Final.pdf',page:13,date:'2021-12',accessed:'2026-12-19',observed:'undated',
    sha256:'280ec68a7b2f81b955ecc652f14c7dfa942cc5a9ebe673a9a78cd69c4ff78edf',
    minimum:'https://www.ontario.ca/laws/regulation/900615'}
}
const common={version:1,revision:1,units:'mm',municipality:'waterloo',mount:'rear-centre',fasteners:[],
  roadId:null,destinationId:null,ruleId:null,inventoryId:null,finish:'sign-sheet'}
const evidence={mount:'chosen',fasteners:'chosen',thickness:'inferred',outline:'drawing',font:'chosen',
  colour:'chosen',text:'drawing',cap:'drawing',width:'drawing',height:'drawing',finish:'drawing',border:'drawing'}
export function blade(id,name,suffix,width=null){
  const front={name,suffix,language:'en',short:[]}
  return structuredClone({...common,id,owner:'street-name-signs',authority:'waterloo',family:'cw-611',variant:'local',
    evidence:{...evidence,width:'chosen',...(['king','pommel'].includes(id)?{text:'owner'}:{})},
    source:sources.waterloo,width,height:203,thickness:6,outline:'rectangle',front,reverse:front})
}
export function stop(width,cap=width===758?200:width/3){
  const calibration=width===758
  return structuredClone({...common,id:'stop-'+width,owner:'regulatory-signs',authority:'ontario',family:'ra-1',
    variant:calibration?'calibration':'english',source:sources.ontario,
    evidence:{...evidence,width:calibration?'project':'drawing',height:calibration?'project':'drawing',
      border:calibration?'project':'inferred',cap:calibration?'project':'inferred',font:'project'},
    width,height:width,thickness:3,outline:'octagon',front:{name:'STOP',language:'en',cap},reverse:null})
}
// Frozen 13 December plan inputs for repeatable fit specimens. Coverage
// compares the current inventory separately so edits cannot silently disappear.
export function streetBlade(label){
  const words=label.split(' ')
  const direction=['West','East','North','South'].includes(words.at(-1))?words.pop():undefined
  const suffix=words.pop(),name=words.join(' ')
  const face=blade('plan-'+label.toLowerCase().replaceAll(' ','-'),name,suffix)
  face.evidence.text='owner'
  face.inventoryId=label
  for(const side of [face.front,face.reverse]){
    if(direction)side.direction=direction
    if(label==='Pommel Gate Crescent')side.short=[{suffix:'Cres'}]
  }
  return face
}
export const entries=[...panels,...streetNames.filter(n=>!['Bricker Ave','Pommel Gate Crescent'].includes(n)).map(streetBlade),
  blade('daleside','Daleside','Pl'),blade('bricker','Bricker','Ave'),blade('lake-louise','Lake Louise','Blvd',914),
  blade('waterton','Waterton','Ct'),blade('king','King','St'),blade('pommel','Pommel Gate','Cres'),
  ...[600,750,758,900,1200].map(n=>stop(n))
].sort((a,b)=>a.id.localeCompare(b.id))

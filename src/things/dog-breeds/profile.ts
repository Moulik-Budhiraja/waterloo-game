export const breeds=[
  ['Labrador Retriever',[58,56,24,11,17,30],'drop','otter','dense','lab','even'],
  ['Golden Retriever',[56,55,23,11,16,29],'drop','flag','feather','gold','even'],
  ['German Shepherd',[62,65,23,13,17,34],'point','brush','dense','saddle','reach'],
  ['French Bulldog',[31,32,19,4,15,12],'bat','stub','sleek','mask','quick'],
  ['Poodle (standard)',[52,48,17,12,13,21],'drop','high','curl','solid','reach'],
  ['Australian Shepherd',[52,53,20,10,15,23],'tip','brush','ruff','merle','even'],
  ['Havanese',[25,29,11,5,9,5],'drop','curl','silk','parti','quick'],
  ['Shetland Sheepdog',[37,37,13,8,10,9],'tip','brush','ruff','sable','quick'],
  ['Cavalier King Charles Spaniel',[32,33,13,5,11,7],'spaniel','flag','feather','parti','even'],
  ['Portuguese Water Dog',[51,49,20,9,15,21],'drop','high','wave','tux','even'],
  ['Bernese Mountain Dog',[65,67,28,12,19,43],'drop','brush','ruff','tri','even'],
  ['Siberian Husky',[55,55,19,10,15,22],'point','sickle','dense','wolf','reach'],
  ['Beagle',[36,38,15,8,12,12],'spaniel','high','sleek','hound','quick'],
  ['Pug',[29,28,16,3,13,8],'rose','curl','sleek','mask','quick'],
  ['Chihuahua',[20,21,8,4,8,2.5],'bat','sickle','sleek','solid','quick'],
  ['Jack Russell Terrier',[28,32,12,6,10,7],'tip','high','wire','parti','quick'],
  ['West Highland White Terrier',[28,28,13,6,11,8],'point','high','wire','snow','quick'],
  ['Yorkshire Terrier',[21,22,9,4,8,3],'point','high','silk','steel','quick'],
  ['Miniature Schnauzer',[34,32,14,7,11,7],'tip','high','wire','steel','quick'],
  ['Boxer',[59,55,24,7,17,29],'tip','high','sleek','brindle','reach'],
  ['American Staffordshire Terrier',[46,47,23,8,17,25],'rose','whip','sleek','patch','even'],
  ['Staffordshire Bull Terrier',[38,39,21,7,16,16],'rose','whip','sleek','brindle','quick'],
  ['Border Collie',[51,54,18,11,14,19],'tip','brush','feather','tux','reach'],
  ['Dachshund',[23,41,12,9,10,8],'drop','whip','sleek','points','quick'],
  ['Pembroke Welsh Corgi',[29,43,16,8,12,12],'bat','brush','dense','sable','quick'],
  ['Basset Hound',[34,53,20,11,15,25],'spaniel','high','sleek','hound','even'],
  ['Great Dane',[80,77,30,16,21,65],'drop','whip','sleek','patch','reach'],
  ['Greyhound',[72,68,18,15,13,31],'rose','whip','sleek','brindle','reach'],
  ['Whippet',[48,46,13,11,10,13],'rose','whip','sleek','patch','reach'],
  ['Rottweiler',[63,64,28,11,20,46],'drop','whip','dense','points','even'],
  ['Shiba Inu',[39,39,15,8,12,10],'point','curl','dense','fox','quick'],
  ['Samoyed',[55,56,21,10,15,24],'point','curl','ruff','snow','even'],
  ['Pomeranian',[22,21,9,4,8,3],'point','curl','ruff','gold','quick'],
  ['Shih Tzu',[25,29,13,4,11,6],'drop','curl','silk','parti','quick'],
  ['Bichon Frise',[27,28,12,5,10,6],'drop','curl','curl','snow','quick'],
  ['English Cocker Spaniel',[40,40,16,8,13,14],'spaniel','flag','feather','solid','even'],
  ['English Springer Spaniel',[50,51,19,10,15,22],'spaniel','flag','feather','parti','reach'],
  ['Nova Scotia Duck Tolling Retriever',[48,49,18,10,14,20],'drop','flag','feather','fox','even'],
  ['Newfoundland',[70,74,32,12,22,60],'drop','brush','ruff','black','even'],
  ['Great Pyrenees',[72,75,28,12,19,48],'drop','brush','ruff','snow','even'],
] as const

type Parent={row:number,parts:number}
type Kind='direct'|'cross'|'unknown'|'doodle'
export type Choices={row?:number,months?:number,mass?:number,draws?:Record<string,number>,
  parents?:readonly Parent[],kind?:Kind,largeRescue?:boolean}
export const palette={black:0x242324,chocolate:0x603d30,tan:0xbf814b,chestnut:0x984e32,gold:0xd9a25d,
  cream:0xe7cfa2,white:0xeeeae0,steel:0x66717b,silver:0xc9c8c3}
const pigments={
  lab:['black','chocolate','cream'],gold:['cream','gold','chestnut'],solid:['black','chocolate','white','gold'],
  saddle:['tan'],mask:['tan'],sable:['gold'],merle:['steel'],tri:['black'],parti:['chestnut','chocolate'],tux:['black'],
  wolf:['steel'],hound:['white'],snow:['white'],steel:['steel'],brindle:['tan'],patch:['black','tan'],
  points:['black'],fox:['chestnut'],black:['black']
} as const
export const hairSpecs={sleek:[4,0,0],dense:[12,0,0],feather:[16,1,0],ruff:[28,2,0],silk:[40,2,12],
  wire:[15,1,18],wave:[24,4,10],curl:[22,6,14]} as const
const large=[1,2,3,5,6,10,11,12,20,21,26,27,28,30,32,37,39,40]
const encoder=new TextEncoder()
function immutable<T>(value:T):T{
  if(value&&typeof value==='object'){
    for(const v of Object.values(value))immutable(v)
    Object.freeze(value)
  }
  return value
}
export function resolve(id:string,seed=138,options:Choices={}){
  if(typeof id!=='string'||!id.trim()||seed!==(seed>>>0))throw Error('Invalid dog key')
  const channels:Record<string,number>={}
  function hash(key:string,attempt=0){
    let h=2166136261
    for(const byte of encoder.encode(JSON.stringify([1,seed,id,key,attempt])))h=Math.imul(h^byte,16777619)>>>0
    return h
  }
  function draw(n:number,key:string){
    let value=options.draws?.[key]
    if(value===undefined){
      let attempt=0
      do{value=hash(key,attempt++)}while(value>=Math.floor(4294967296/n)*n)
      value%=n
    }
    if(!Number.isInteger(value)||value<0||value>=n)throw Error('Invalid draw '+key)
    return channels[key]=value
  }
  const largeRescue=options.largeRescue??false
  let row=options.row,kind:Kind=options.kind??(largeRescue?'unknown':options.parents?'cross':'direct')
  let parents=options.parents?.map(({row,parts})=>({row,parts}))
  if(!['direct','cross','unknown','doodle'].includes(kind)||row!==undefined&&(parents||kind!=='direct')||
    largeRescue&&kind!=='unknown')throw Error('Conflicting sources')
  if(kind==='direct'&&row===undefined&&!parents){
    const t=draw(1000,'type')
    if(t<500)row=1+[100,185,250,300,345,385,420,450,475,500].findIndex(end=>t<end)
    else if(t<710)row=11+Math.floor((t-500)/7)
    else if(t<800){
      kind='doodle'
      parents=[{row:t<755?1:2,parts:1},{row:5,parts:1}]
    }else kind='unknown'
  }
  if(kind==='unknown'&&!parents){
    const pool=largeRescue?[...large]:breeds.map((_,i)=>i+1)
    parents=Array.from({length:2+draw(3,'count')},(_,i)=>({
      row:pool.splice(draw(pool.length,'parent/'+i),1)[0],parts:1+draw(9,'weight/'+i)}))
  }
  if(row!==undefined)parents=[{row,parts:1}]
  if(!parents||(kind==='direct'?parents.length!==1||parents[0].parts!==1:parents.length<2||parents.length>4)||
    new Set(parents.map(p=>p.row)).size!==parents.length||
    parents.some(p=>!Number.isInteger(p.row)||!breeds[p.row-1]||!Number.isInteger(p.parts)||p.parts<1||p.parts>9||
      largeRescue&&!large.includes(p.row))||
    kind==='doodle'&&(parents.length!==2||![1,2].includes(parents[0].row)||parents[1].row!==5||parents.some(p=>p.parts!==1)))
    throw Error('Invalid parents')
  const mixed=kind!=='direct',doodle=kind==='doodle'
  row=mixed?undefined:parents[0].row
  const age=options.months===undefined?draw(100,'age'):0
  const months=options.months===undefined?(age<10?6:age<85?48:120):options.months
  if(!Number.isSafeInteger(months)||months<0)throw Error('Invalid age')
  const band=months<12?'puppy':months<96?'adult':'senior'
  const puppy=band==='puppy'
  const total=parents.reduce((n,p)=>n+p.parts,0)
  const traits=parents.map(p=>breeds[p.row-1])
  const poodle=parents.some(p=>p.row===5)&&(!mixed||options.draws?.poodle!==undefined)?draw(10,'poodle'):0
  const shapes=parents.map(p=>({index:p.row===5&&poodle>=5?(poodle>=8?41:40):p.row-1,weight:p.parts/total}))
  const anchors=shapes.map(({index})=>index===41?[25,23,9,5,8,3]:index===40?[34,31,12,7,10,7]:breeds[index][1])
  const mean=(f:(i:number)=>number)=>shapes.reduce((v,s,i)=>v+f(i)*s.weight,0)
  const scale=(96+(largeRescue?4+draw(5,'size'):draw(9,'size')))/100*(puppy?.65:1)
  const [H,B,W,M,K]=[0,1,2,3,4].map(j=>mean(i=>anchors[i][j])/100*scale*(puppy?(j===4?1.2:j===3?.85:1):1))
  const mass=options.mass===undefined?mean(i=>anchors[i][5])*(scale/(puppy?.65:1))**3*(puppy?.32:1):options.mass
  if(!Number.isFinite(mass)||mass<=0)throw Error('Invalid mass')
  function pick(key:string){
    let ticket=draw(total,key)
    return parents!.findIndex(p=>(ticket-=p.parts)<0)
  }
  const left=pick('ear'),right=mixed&&draw(4,'split')===0?(left+1)%traits.length:left
  const tail=pick('tail'),length=pick('hair'),wave=pick('curl'),face=pick('face')
  const pattern=traits[pick('pattern')][5],step=pick('gait')
  const gait=shapes[step].index>=40?'quick':traits[step][6]
  const hair=doodle?(draw(2,'doodleHair')?'curl':'wave'):traits[length][4]
  const curl=doodle?hair:traits[wave][4],furnishings=doodle?'curl':traits[face][4]
  const list=pigments[pattern],pigment=list[draw(list.length,'pigment')]
  function spots(side:string){
    if(!['parti','merle','patch'].includes(pattern))return []
    return Array.from({length:3+draw(5,'spots/'+side)},(_,i)=>{
      const u=(field:string)=>draw(1001,'spot/'+side+'/'+i+'/'+field)/1000
      return {z:(u('u')-.5)*.70*B,y:(.74+(u('v')-.5)*.364)*H,r:(.06+.09*u('radius'))*B}
    })
  }
  function grey(region:string,side:string,n:number){
    if(band!=='senior')return []
    return Array.from({length:100},(_,i)=>({i,h:hash('grey/'+region+'/'+side+'/'+i)}))
      .sort((a,b)=>a.h-b.h||a.i-b.i).slice(0,n).map(p=>p.i)
  }
  const name=mixed?(doodle?(parents[0].row===1?'Labradoodle':'Goldendoodle'):'mixed'):traits[0][0]
  return immutable({version:1,revision:'companion-2',kind,id,seed,row,parents,largeRescue,known:kind!=='unknown',
    name,months,band,ownerMass:options.mass,shapes,H,B,W,M,K,scale,mass,ears:{l:traits[left][2],r:traits[right][2]},
    donors:{l:shapes[left].index,r:shapes[right].index,tail:shapes[tail].index},
    tail:traits[tail][3],hair,curl,furnishings,pattern,pigment,gait,
    waist:mean(i=>[27,28].includes(shapes[i].index)?.26:.36),
    muzzle:mean(i=>[3,13,19,20,21,33].includes(shapes[i].index)?.72:.54),
    walk:{quick:1.1,even:1.5,reach:1.7}[gait]*(band==='adult'?1:.8),
    socks:{l:mixed&&draw(4,'sock/l')===0,r:mixed&&draw(4,'sock/r')===0},
    silver:{muzzle:{l:grey('muzzle','l',65),r:grey('muzzle','r',65)},brow:{l:grey('brow','l',30),r:grey('brow','r',30)}},
    tone:(94+draw(13,'tone'))/100,spots:{l:spots('l'),r:spots('r')},channels})
}
export type Dog=ReturnType<typeof resolve>

// Replay the original draw path, including generated parents and any explicit mass.
export function replay(d:Dog,months?:number){
  const generated=d.channels.type!==undefined
  return resolve(d.id,d.seed,{draws:d.channels,months:months??(d.channels.age===undefined?d.months:undefined),
    mass:d.ownerMass,largeRescue:d.largeRescue,kind:generated?undefined:d.kind,
    parents:generated||d.channels.count!==undefined?undefined:d.parents})
}

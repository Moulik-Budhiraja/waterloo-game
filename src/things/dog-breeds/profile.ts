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
] as const

export type Choices={row?:number,months?:number,mass?:number,draws?:Record<string,number>}
const colours={black:0x242324,chocolate:0x603d30,tan:0xbf814b,chestnut:0x984e32,gold:0xd9a25d,
  cream:0xe7cfa2,white:0xeeeae0,steel:0x66717b}
export const palette=colours
const pigments={
  lab:['black','chocolate','cream'],gold:['cream','gold','chestnut'],solid:['black','chocolate','white','gold'],
  saddle:['tan'],mask:['tan'],sable:['gold'],merle:['steel'],tri:['black'],parti:['chestnut','chocolate'],tux:['black']
} as const
function immutable<T>(value:T):T{
  if(value&&typeof value==='object'){
    for(const v of Object.values(value))immutable(v)
    Object.freeze(value)
  }
  return value
}
export function resolve(id:string,seed=138,options:Choices={}){
  const channels:Record<string,number>={}
  function draw(n:number,key:string){
    let value=options.draws?.[key]
    if(value===undefined){
      let attempt=0,h
      do{
        h=2166136261
        for(const byte of new TextEncoder().encode(JSON.stringify([1,seed,id,key,attempt++])))h=Math.imul(h^byte,16777619)>>>0
      }while(h>=Math.floor(4294967296/n)*n)
      value=h%n
    }
    if(!Number.isInteger(value)||value<0||value>=n)throw Error('Invalid draw '+key)
    return channels[key]=value
  }
  const months=options.months??48
  if(typeof id!=='string'||!id.trim()||seed!==(seed>>>0)||!Number.isSafeInteger(months)||months<12||months>=96)
    throw Error('Expected an adult dog and uint32 seed')
  const row=options.row??(1+[100,185,250,300,345,385,420,450,475,500,507].findIndex(end=>draw(1000,'type')<end))
  if(!Number.isInteger(row)||!breeds[row-1])throw Error('Unsupported breed')
  const [name,anchor,ear,tail,hair,pattern,step]=breeds[row-1]
  const poodle=row===5?draw(10,'poodle'):0
  const shape=poodle>=8?12:poodle>=5?11:row-1
  const dimensions=shape===12?[25,23,9,5,8,3]:shape===11?[34,31,12,7,10,7]:anchor
  const scale=(96+draw(9,'size'))/100
  const [H,B,W,M,K]=dimensions.map(cm=>cm*scale/100)
  const mass=options.mass??dimensions[5]*scale**3
  if(!Number.isFinite(mass)||mass<=0)throw Error('Invalid mass')
  const gait=shape>=11?'quick':step
  const list=pigments[pattern],pigment=list[draw(list.length,'pigment')]
  function spots(side:string){
    if(pattern!=='parti'&&pattern!=='merle')return []
    return Array.from({length:3+draw(5,'spots/'+side)},(_,i)=>{
      const u=(field:string)=>draw(1001,'spot/'+side+'/'+i+'/'+field)/1000
      return {z:(u('u')-.5)*.70*B,y:(.74+(u('v')-.5)*.364)*H,r:(.06+.09*u('radius'))*B}
    })
  }
  return immutable({version:1,revision:'companion-1',kind:'direct',id,seed,row,parents:[{row,parts:1}],known:true,
    name,months,shape,H,B,W,M,K,scale,mass,ears:{l:ear,r:ear},tail,hair,pattern,pigment,gait,
    walk:{quick:1.1,even:1.5,reach:1.7}[gait],tone:(94+draw(13,'tone'))/100,spots:{l:spots('l'),r:spots('r')},channels})
}
export type Dog=ReturnType<typeof resolve>

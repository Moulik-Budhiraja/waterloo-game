import {palette} from './data.ts'
import {profiles} from './profiles.ts'
import {makers,defaults} from './book.ts'

// Line assignments are permanent book numbers, independent of manifest order.
type Line=[string,number[],string,string[],number,string]
const lines:Line[]=[
  ['bare',[1,2,3,4,5,6,8,10],'ghp',['sedan','hatch'],4500,'compact-sedans'],
  ['M',[1,2,3,4,5,6,7,8,9],'ghpo',['sedan'],2000,'midsize-sedans'],
  ['H',[1,2,3,4,5,6,8,10],'g',['five-door'],1100,'subcompact-cars'],
  ['H1',[10],'g',['microcar'],1100,'subcompact-cars'],
  ['C',[11,12,13,14,15],'gdhp',['sedan'],800,'luxury-cars'],
  ['W',[1,2,3,7,10,13],'gd',['wagon'],600,'wagons-and-hatch-wagons'],
  ['P',[1,3,4,5,7,8,9,10,12],'g',['coupe','convertible'],500,'sports-and-performance-cars'],
  ['N',[7,8,9],'g',['sedan'],400,'legacy-full-size-sedans'],
  ['R',[7,8,9,10,13],'g',['coupe'],95,'classic-and-collector-cars'],
  ['Z',[9,12,16],'g',['coupe'],5,'exotic-supercars'],
  ['E',[1,2,3,5,6,8,10,17,18],'b',['sedan','crossover'],100,'battery-electric-cars'],
  ['X',[1,2,3,4,5,6,7,8,9,10],'gdhp',['crossover'],5500,'compact-crossovers'],
  ['S',[1,2,3,4,5,6,8],'gh',['crossover'],1800,'subcompact-crossovers'],
  ['U',[1,2,3,5,6,7,8,9,13],'ghp',['suv'],1500,'midsize-three-row-suvs'],
  ['G',[2,7,8,9],'gd',['suv'],500,'full-size-suvs'],
  ['L',[11,12,13,14,15],'gdhp',['suv'],700,'luxury-suvs'],
  ['F',[7,8,9],'gdhbo',['regular','extended','crew'].flatMap(c=>[c+'-short',c+'-long']),7000,'full-size-pickups'],
  ['J',[1,2,3,7,8,9],'ghb',['crew'],2500,'midsize-pickups'],
  ['D',[7,8,9,20],'gd',['crew'],500,'heavy-duty-pickups'],
  ['V',[1,2,6,7,8,9],'ghp',['minivan'],6500,'minivans'],
  ['A',[7,8,9,19],'gdbo',['high-roof','low-roof'],3500,'cargo-and-trade-vans']
]
export const fuels:Record<string,string>={g:'petrol',d:'diesel',b:'electric',h:'hybrid',p:'plug-in',o:'unknown'}
const modernX:Record<number,number>={1:55363,2:77556,3:32737,4:30000,5:30000,7:30000}
function windows(s:string){
  switch(s){
    case 'bare':return [[2005,2015],[2016,2026]]
    case 'N':return [[1995,2018]]
    case 'R':return [1950,1960,1970,1980].map(y=>[y,y+9])
    case 'H':case 'W':return [[1995,2007],[2008,2018],[2019,2026]]
    default:return [[s==='M'?2007:2008,2018],[2019,2026]]
  }
}
export function identity(no:number,token:string,grade:string){
  const [maker,r]=makers[no]
  const model=!token?r:no===13||no>=7&&no<=9?r+'-'+token:no>=10&&no<=12?token+' '+r:
    no>=24?r+token:no>=19?token+'/'+r:no>=17?r+'.'+token:r+' '+token
  return {no,make:maker.toLowerCase(),maker,model,token,grade,face:grade,display:[maker,model,grade].join(' ')}
}
export function specification(s:string,body:string,f:string,start:number){
  const [length,width,height,massKg,handling,places,tank,newCAD,usedCAD,appeal]=defaults[s]
  const cab=['regular','extended','crew'].indexOf(body.split('-')[0])
  const seats=s==='H1'?2:s==='F'?3+cab:places
  const l=s==='H1'?2.7:s==='F'?([53,56,59][cab]+(body.endsWith('long')?5:0))/10:length
  const profile=s==='bare'&&start===2005?'oldsedan':handling
  const battery=f==='b'?75000:f==='h'?1500:f==='p'?18000:0
  const engine=f==='d'?'diesel':f==='b'?null:f==='o'?'unknown':'petrol'
  const stores=[]
  if(engine)stores.push({kind:engine,capacity:tank*1000,unit:'mL',dispense:f!=='o'})
  if(battery)stores.push({kind:'electric',capacity:battery,unit:'Wh',dispense:f!=='h'})
  const electricWork=f==='b'&&s!=='E'
  return {bounds:[width,height,l],massKg,seats,appeal,profile,targets:profiles[profile],
    motorProfile:electricWork?profiles.ev:null,electricWork,engine,motor:!!battery,stores,
    grossKg:s==='D'?5200:['F','J'].includes(s)?3500:null,
    capacity:stores[0].capacity,unit:stores[0].unit,fuel:fuels[f],
    newCents:newCAD*100,usedCents:(s==='bare'&&start===2005||s==='X'&&start===2008?7499:usedCAD)*100,
    gradeFuel:engine==='petrol'?['C','L','P','Z'].includes(s)?'premium':'regular':null}
}
export function* production(){
  for(const [s,numbers,codes,bodies,tickets,owner] of lines)
  for(const no of numbers)for(const [start,last] of windows(s))for(const f of codes){
    if(s==='X'&&start===2019&&!modernX[no])continue
    const first=Math.max(start,'bpo'.includes(f)?2019:f==='h'?2008:0)
    if(first>last)continue
    const grades=['bare','X','F'].includes(s)?['Plain','Rise','Crest']:['C','L','Z'].includes(s)?['Crest']:['Rise']
    for(const body of bodies)for(const grade of grades){
      const name=identity(no,s==='bare'?'':s,grade)
      const category=['F','D','J'].includes(s)?'pickup':['A','V'].includes(s)?'van':
        ['X','S','U','G','L'].includes(s)||body==='crossover'?'multi-purpose':'car'
      const id=[name.make,s,start,body,grade,fuels[f]].join('-').toLowerCase()
      const family=['bare','X'].includes(s)?owner+'-'+start+'-'+last:owner
      const modern=s==='X'?modernX[no]??1:s==='bare'?no===1?31774:20000:s==='F'?no===7?133857:60000:1
      const row={id,revision:1,identityRevision:1,...name,family,duty:'civilian',installed:false,
        first,last,year:last,host:null,asset:null,segment:s==='H1'?'H':s,class:category,body,
        equipment:[] as string[],tag:'normal',engineFactor:1,...specification(s,body,f,start),
        restoredUsedCents:s==='R'?3800000:null,
        retail:last===2026&&f!=='o',palette,tickets:f==='o'?100:tickets,modern,start,donor:null as string|null}
      yield row
      if(s==='bare'&&no===1&&grade==='Rise'&&body==='sedan'&&f==='g'){
        const old=start===2005
        yield {...row,id:id+(old?'-beater':'-tuner'),donor:id,first:start,last:start,year:start,retail:false,
          family:old?'old-beaters-1995-2007':'modified-tuner-cars',usedCents:old?249900:row.usedCents}
      }
    }
  }
}
export type Planned=ReturnType<typeof production> extends Generator<infer T>?T:never

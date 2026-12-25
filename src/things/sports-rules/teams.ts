/** Every opponent the two schools' calendars name, as one ID, the name people see and the other ways it is written. */
const oua:readonly (readonly [id:string,name:string,...other:string[]])[]=[
  ['waterloo-warriors','Waterloo Warriors','Waterloo','University of Waterloo'],
  ['laurier-golden-hawks','Laurier Golden Hawks','Laurier','Wilfrid Laurier'],
  ['algoma-thunderbirds','Algoma Thunderbirds','Algoma'],
  ['brock-badgers','Brock Badgers','Brock'],
  ['carleton-ravens','Carleton Ravens','Carleton'],
  ['guelph-gryphons','Guelph Gryphons','Guelph','University of Guelph'],
  ['lakehead-thunderwolves','Lakehead Thunderwolves','Lakehead'],
  ['laurentian-voyageurs','Laurentian Voyageurs','Laurentian'],
  ['mcmaster-marauders','McMaster Marauders','McMaster'],
  ['nipissing-lakers','Nipissing Lakers','Nipissing'],
  ['ontario-tech-ridgebacks','Ontario Tech Ridgebacks','Ontario Tech'],
  ['ottawa-gee-gees','Ottawa Gee-Gees','Ottawa'],
  ['queens-gaels','Queen’s Gaels','Queen’s'],
  ['tmu-bold','TMU Bold','TMU'],
  ['toronto-varsity-blues','Toronto Varsity Blues','Toronto'],
  ['trent-excalibur','Trent Excalibur','Trent'],
  ['western-mustangs','Western Mustangs','Western','Western University'],
  ['windsor-lancers','Windsor Lancers','Windsor'],
  ['york-lions','York Lions','York']
]
const others:typeof oua=[
  ['blackswans-rfc','Blackswans RFC'],
  ['conestoga-condors','Conestoga Condors','Conestoga College'],
  ['dalhousie-tigers','Dalhousie Tigers'],
  ['manitoba-bisons','Manitoba Bisons','Manitoba'],
  ['memorial-seahawks','Memorial Seahawks'],
  ['midwestern-ontario-bearcats','Midwestern Ontario BearCats','Midwestern Ontario Bear Cats'],
  ['mount-royal-cougars','Mount Royal Cougars'],
  ['ontario-nationals','Ontario Nationals','Ontario Nationals U18'],
  ['ontario-terriers','Ontario Terriers','Terriers Baseball'],
  ['seneca-sting','Seneca Sting'],
  ['ubc-thunderbirds','UBC Thunderbirds'],
  ['unb-reds','UNB Reds','New Brunswick'],
  ['victoria-vikes','Victoria Vikes']
]
const plain=(s:string)=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const known=new Map([...oua,...others].flatMap(([id,...all])=>all.map(n=>[plain(n),id] as const)))
const titles=new Map([...oua,...others].map(([id,name])=>[id,name] as const)),members=new Set(oua.map(([id])=>id))
/** One team for any way of writing it, or nothing for a meet or a championship. */
export function teamId(text:string){
  // A dual meet has its own name, with the other school in brackets.
  const inside=/\(([^)]+)\)\s*$/.exec(text)
  return known.get(plain(text))??(inside?known.get(plain(inside[1])):undefined)
}
export const teamName=(id:string)=>titles.get(id)??id
/** Teams that play for the Ontario tables. Games against any other are exhibitions. */
export const inTable=(id:string)=>members.has(id)

const both={'mens-basketball':'mens-basketball','womens-basketball':'womens-basketball','mens-soccer':'mens-soccer','mens-rugby':'mens-rugby',
  'womens-rugby':'womens-rugby',football:'football',baseball:'baseball',squash:'squash'}
/** What each school calls a sport, and the one name used here. */
export const sports:Readonly<Record<string,Readonly<Record<string,string>>>>={
  'waterloo-warriors':{...both,'mens-ice-hockey':'mens-ice-hockey','womens-ice-hockey':'womens-ice-hockey','womens-soccer':'womens-soccer',
    'field-hockey':'field-hockey','mens-volleyball':'mens-volleyball','womens-volleyball':'womens-volleyball','mens-tennis':'mens-tennis',
    'womens-tennis':'womens-tennis','mens-swimming-and-diving':'swimming','cross-country':'cross-country'},
  'laurier-golden-hawks':{...both,mhockey:'mens-ice-hockey',whock:'womens-ice-hockey',wsoc:'womens-soccer','mens-lacrosse':'mens-lacrosse',
    'womens-lacrosse':'womens-lacrosse',wsoft:'softball',mcurling:'curling',swimming:'swimming'}
}
/** The rules a varsity sport is played by. */
export const varsityRules:Readonly<Record<string,string>>={
  'mens-basketball':'basketball-varsity','womens-basketball':'basketball-varsity','mens-ice-hockey':'hockey-varsity','womens-ice-hockey':'hockey-varsity',
  'mens-soccer':'soccer-varsity','womens-soccer':'soccer-varsity',football:'football-varsity','mens-rugby':'rugby-varsity','womens-rugby':'rugby-varsity',
  'mens-lacrosse':'lacrosse-varsity','womens-lacrosse':'lacrosse-varsity','field-hockey':'field-hockey-varsity',
  baseball:'baseball-varsity',softball:'softball-varsity','mens-volleyball':'volleyball-varsity','womens-volleyball':'volleyball-varsity',
  'mens-tennis':'tennis-varsity','womens-tennis':'tennis-varsity',squash:'squash-varsity',swimming:'swimming-varsity'
}

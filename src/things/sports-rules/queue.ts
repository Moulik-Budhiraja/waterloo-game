/** Who plays next on one court. Nothing here knows about places or bodies, so it runs the same in a test. */
export type Book={groups:string[][]
  /** The side that has kept the court, and how many games in a row it has won. */
  streak:{people:string[],wins:number}|null
  /** What the regulars think of the player, from 0 to 10. */
  respect:number
  /** Seconds the player has been far away while in the queue. */
  away:number}
export type Sides={a:string[],b:string[]}
export const me='player',size=3,least=2,limits={wins:3,call:60,back:120,far:40,away:300,out:15,leaving:10} as const
const start=5
export const fresh=():Book=>({groups:[],streak:null,respect:start,away:0})
const words=(v:unknown,most:number)=>Array.isArray(v)&&v.length>0&&v.length<=most&&v.every(p=>typeof p==='string'&&p.length>0&&p.length<=120)
export function validBook(v:unknown):v is Book{
  if(!v||typeof v!=='object')return false
  const {groups,streak,respect,away}=v as Book
  return Object.keys(v).sort().join()==='away,groups,respect,streak'&&Array.isArray(groups)&&groups.length<=60&&groups.every(g=>words(g,20))&&
    new Set(groups.flat()).size===groups.flat().length&&Number.isFinite(respect)&&respect>=0&&respect<=10&&Number.isFinite(away)&&away>=0&&
    (streak===null||!!streak&&words(streak.people,20)&&Number.isSafeInteger(streak.wins)&&streak.wins>0)
}

/** `skill` is a saved skill from 0 to 100, and `able` is false for anyone hurt, dead, in jail or gone. */
export function createQueue(book:Book,skill:(id:string)=>number,able:(id:string)=>boolean=()=>true,changed:()=>void=()=>{}){
  let staying:string[]=[]
  /** Each point of respect counts as two points of skill when sides are picked. */
  const rate=(id:string)=>skill(id)+(id===me?2*book.respect:0)
  const better=(a:string,b:string)=>rate(b)-rate(a)||(a<b?-1:1)
  function clean(){book.groups=book.groups.map(g=>g.filter(able)).filter(g=>g.length)}
  function put(group:readonly string[],first=false){
    const g=group.filter(p=>!book.groups.some(q=>q.includes(p)))
    if(g.length)book.groups[first?'unshift':'push']([...g])
  }
  function remove(id:string){book.groups=book.groups.map(g=>g.filter(p=>p!==id)).filter(g=>g.length)}
  /** Whole groups in order. Only when no whole group fits is one broken up, its best first. */
  function take(n:number){
    const out:string[]=[]
    for(const g of [...book.groups])if(g.length<=n-out.length){out.push(...g);book.groups.splice(book.groups.indexOf(g),1)}
    for(const g of [...book.groups]){
      const some=[...g].sort(better).slice(0,n-out.length)
      out.push(...some);some.forEach(remove)
    }
    return out
  }
  const retained=(id:string)=>staying.includes(id)
  return {book,rate,retained,
    releaseWinners(){
      if(!staying.length)return
      staying=[];book.streak=null
      changed()
    },
    has:(id:string)=>book.groups.some(g=>g.includes(id)),
    /** How many people are in front of somebody. */
    ahead(id:string){
      const i=book.groups.findIndex(g=>g.includes(id))
      return i<0?-1:book.groups.slice(0,i).flat().length
    },
    people:()=>book.groups.flat(),
    join(id:string){
      if(!id||retained(id)||book.groups.some(g=>g.includes(id)))return false
      put([id]);if(id===me)book.away=0
      changed()
      return true
    },
    leave(id:string){
      if(!retained(id)&&!book.groups.some(g=>g.includes(id)))return false
      staying=staying.filter(p=>p!==id)
      remove(id);changed()
      return true
    },
    /** A game is over. The winners keep the court unless they have won three in a row and two groups are waiting. */
    finish(line:Sides,winner:'a'|'b'|null){
      clean()
      const waiting=book.groups.length,others=(g:readonly string[])=>g.filter(p=>p!==me)
      const won=winner?line[winner]:[],lost=winner?[line[winner==='a'?'b':'a']]:[line.a,line.b]
      const same=!!book.streak&&won.length>0&&won.every(p=>book.streak!.people.includes(p))
      const wins=won.length?(same?book.streak!.wins:0)+1:0
      const stays=won.length>0&&!(wins>=limits.wins&&waiting>=2)
      for(const g of lost)put(others(g))
      if(stays){staying=[...won];book.streak={people:[...won],wins}}
      else{staying=[];book.streak=null;put(others(won))}
      changed()
      return {stays,wins,waiting}
    },
    /** The two sides of the next game: whoever stays, and those next in line. Null when there are too few. */
    pick():Sides|null{
      clean()
      staying=staying.filter(able)
      const total=staying.length+book.groups.flat().length,n=Math.min(size,Math.floor(total/2))
      if(n<least)return null
      if(staying.length>n)put(staying.splice(n),true)
      let a:string[],b:string[]
      if(staying.length){
        // A side that lost somebody is filled up first.
        b=[...staying,...take(n-staying.length)];a=take(n)
      }else{
        // The two best residents are captains and choose in turn from everybody who got on.
        const pool=take(n*2).sort(better),captains=pool.filter(p=>p!==me).slice(0,2),left=pool.filter(p=>!captains.includes(p))
        a=[captains[0]];b=[captains[1]]
        // The second captain chooses first, then they take turns.
        for(let i=0;left.length;i++)(i%2?a:b).push(left.shift()!)
      }
      staying=[]
      // The player's side starts with the ball, else the newcomers do.
      if(b.includes(me)&&!book.streak)[a,b]=[b,a]
      changed()
      return {a,b}
    },
    /** The player was called and did not come: the next person plays, and they go first in the queue. */
    miss(sides:Sides):Sides|null{
      const on=book.groups.flat().filter(able)[0]
      if(on)remove(on)
      const swap=(g:string[])=>g.flatMap(p=>p===me?on?[on]:[]:[p]),out={a:swap(sides.a),b:swap(sides.b)}
      put([me],true)
      if(!on){
        // Nobody else is waiting, so the sides are made equal again.
        const n=Math.min(out.a.length,out.b.length)
        if(n<least){
          put(out.a);put(out.b)
          changed()
          return null
        }
        for(const g of [out.a,out.b])put(g.splice(n))
      }
      changed()
      return out
    },
    /** The next resident who can go on at once. */
    next(){
      clean()
      const on=book.groups.flat().find(p=>p!==me)
      if(on){remove(on);changed()}
      return on
    },
    respect(by:number){
      const was=book.respect
      book.respect=Math.max(0,Math.min(10,was+by))
      if(book.respect!==was)changed()
      return book.respect
    },
    /** Time passes with the player so many metres from the court, in the queue or called from it. True when it takes them out. */
    tick(dt:number,metres:number,called=false){
      if(!called&&!book.groups.some(g=>g.includes(me))){book.away=0;return false}
      if(metres<=limits.far){book.away=0;return false}
      book.away+=dt
      if(book.away<limits.away-1e-6)return false
      remove(me);book.away=0;changed()
      return true
    }
  }
}
export type CourtQueue=ReturnType<typeof createQueue>

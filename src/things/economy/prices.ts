import {limit,Shortfall,canonical,owner} from './ledger.ts'
import {boundary,freeze} from '../game-clock/calendar.ts'
import {validate} from '../feature-modules/storage.ts'

export function check(ok:unknown,reason='invalid'):asserts ok{if(!ok)throw Error(reason)}
export function amount(n:number,min=0,max=limit){
  check(Number.isSafeInteger(n)&&n>=min&&n<=max,'range')
  return n
}
export const text=(s:string)=>typeof s==='string'&&!!s.trim()
export const round=(n:bigint,d:bigint)=>amount(Number((n+d/2n)/d))
export type Key={seller:string,city:string,product:string,variant:string,unit:string,channel:string}
export type Row=Key & {start:number,end:number,cents:number,minimum:number,revision:number,url:string,observed:string,
  tax:'hot'|'ordinary'|'final'|'included'|'zero',rate?:5|13,contract?:string,comparable?:string,basis?:string}
export type Basket={merchant:string,place:string,lines:(Key & {quantity:number,discount?:number,contract?:string,modifiers?:string[]})[]}
export type Tender={source:string,till:string,method:'cash'|'electronic',presented?:number,credential?:string}
const match=(r:Key)=>canonical([r.seller,r.city,r.product,r.variant,r.unit,r.channel])
function menu(seller:string,city:string,channel:string,unit:string,url:string,items:Record<string,number>,tax:Row['tax']='final'){
  return Object.entries(items).map(([product,cents]):Row=>({seller,city,channel,unit,url,product,cents,tax,
    variant:'standard',start:0,end:8640000000000000,minimum:1,revision:1,observed:'2026-12-19'}))
}
const fares={cash:400,machine:400,stored:300,app:300,day:800,'adult-month':10400}
export const catalogue=[
  ...menu('cafe-o','Kitchener','pickup','serving','https://cafeo.ca/order',{
    'iced-coffee':275,'iced-americano':400,'iced-americano-misto':525,tea:225,'egg-breakfast':870,
    'smoked-salmon-bagel':988,soup:800,'beef-chili':1000,blt:1525,'triple-cheese-panini':1450,
    'tuna-melt':1500,'pesto-chicken-panini':1550,'caesar-salad':700,'goat-cheese-salad':750,
    'date-square':540,'pecan-square':555,espresso:300,macchiato:325,americano:300},'ordinary')
    .map(r=>({...r,variant:r.product==='iced-coffee'?'16oz':['espresso','macchiato','americano'].includes(r.product)?'small':'standard',
      tax:['tea','espresso','macchiato','americano'].includes(r.product)?'hot' as const:r.tax})),
  ...menu('uw','Waterloo','catering','cup','https://uwaterloo.ca/catering-event-services/beverages',{coffee:250,tea:250,juice:275},'ordinary')
    .map(r=>({...r,minimum:r.product==='coffee'?12:6})),
  ...['Waterloo','Kitchener'].flatMap(city=>menu('grt',city,'transit','fare','https://www.grt.ca/fares-and-payment/fare-prices/',fares)),
  ...menu('Waterloo','Waterloo','parking','offence','https://www.waterloo.ca/parking/parking-rules-and-bylaws/',
    {overnight:4200,'over-three-hours':4200,hydrant:8400,accessible:42000}),
  ...menu('uw','Waterloo','housing','month','https://uwaterloo.ca/campus-housing/fees-contracts/residence',{'clv-family':165000})
    .concat(menu('uw','Waterloo','housing','term','https://uwaterloo.ca/campus-housing/fees-contracts/residence',{'clv-graduate':438700}))
    .map(r=>({...r,start:boundary('2026-09-01',0),end:boundary('2027-09-01',0)}))
]
freeze(catalogue)
export function validRow(r:Row){
  check([r.seller,r.city,r.product,r.variant,r.unit,r.channel,r.observed].every(text)&&r.url.startsWith('https://'))
  check(['ordinary','hot','included','zero','final'].includes(r.tax))
  if(r.tax==='included')check(r.rate===5||r.rate===13)
  if(r.contract!==undefined)check(text(r.contract))
  if(r.comparable!==undefined)check(text(r.comparable))
  if(r.comparable)check(r.channel!=='parking'&&text(r.basis!))
  amount(r.start,0,8640000000000000);amount(r.end,r.start+1,8640000000000000)
  amount(r.minimum,1);amount(r.cents);amount(r.revision,1)
}
export function prices(live:()=>void,initial=catalogue){
  const rows=new Set<Row>(structuredClone(initial))
  function registerPrices(seller:string,input:Row[]){
    live();validate(input)
    const added=structuredClone(input),all=[...rows]
    check(added.length)
    for(const r of added){
      validRow(r);check(r.seller===seller)
      check(!all.some(a=>match(a)===match(r)&&a.contract===r.contract&&!!a.comparable===!!r.comparable&&a.start<r.end&&r.start<a.end),'overlap')
      all.push(r)
    }
    for(const r of added)rows.add(r)
    return ()=>{for(const r of added)rows.delete(r)}
  }
  function price(k:Key & {contract?:string},instant:number){
    live()
    const target=match(k)
    const candidates=[...rows].filter(r=>match(r)===target&&instant>=r.start&&instant<r.end&&(!r.contract||r.contract===k.contract))
    const r=candidates.find(r=>r.contract)??candidates.find(r=>!r.comparable)??candidates[0]
    return r?structuredClone(r):'missing' as const
  }
  function quote(basket:Basket,tender:Tender,instant:number){
    live()
    try{
      validate({basket,tender,instant})
      amount(instant,0,8640000000000000)
      check(basket.lines.length&&text(basket.place)&&['cash','electronic'].includes(tender.method))
      check(owner(tender.till)===basket.merchant)
      const cash=tender.method==='cash'
      if(cash)check(['cash','till'].includes(JSON.parse(tender.till)[1]))
      check(cash===['cash','till'].includes(JSON.parse(tender.source)[1]))
      const lines=basket.lines.map(k=>{
        check(k.city===basket.lines[0].city,'missing')
        if(k.modifiers!==undefined)check(Array.isArray(k.modifiers)&&k.modifiers.every(text))
        const row=price(k,instant)
        check(row!=='missing'&&k.seller===basket.merchant,'missing')
        validRow(row)
        const extension=amount(Number(BigInt(row.cents)*BigInt(amount(k.quantity,row.minimum))))
        return {row,estimated:!!row.comparable,net:extension-amount(k.discount??0,0,extension)}
      })
      const sum=(group:typeof lines)=>group.reduce((n,l)=>amount(n+l.net),0)
      const subtotal=sum(lines),hot=sum(lines.filter(l=>l.row.tax==='hot'))
      let tax=0,included=0
      for(const rate of [5,13]){
        const group=sum(lines.filter(l=>l.row.tax==='ordinary'&&rate===13||l.row.tax==='hot'&&rate===(hot<=400?5:13)))
        tax+=round(BigInt(group)*BigInt(rate),100n)
        included+=round(BigInt(sum(lines.filter(l=>l.row.tax==='included'&&l.row.rate===rate)))*BigInt(rate),BigInt(100+rate))
      }
      const retail=cash&&lines.every(l=>!['parking','housing','debt','import'].includes(l.row.channel))
      const gross=amount(subtotal+tax),rounding=retail?[0,-1,-2,2,1][gross%5]:0,total=amount(gross+rounding)
      const presented=amount(tender.presented??total)
      if(presented<total)throw new Shortfall(presented,total)
      check(cash||presented===total)
      return structuredClone({status:'quoted' as const,basket,tender,lines,subtotal,tax:tax+included,included,rounding,total,presented,
        change:presented-total,expires:Math.min(...lines.map(l=>l.row.end))})
    }catch(e){
      if(e instanceof Shortfall)return {status:e.message,total:e.total,available:e.available,shortfall:e.total-e.available}
      return {status:e instanceof Error?e.message:'invalid'}
    }
  }
  return {registerPrices,price,quote}
}
export type Quote=Extract<ReturnType<ReturnType<typeof prices>['quote']>,{status:'quoted'}>

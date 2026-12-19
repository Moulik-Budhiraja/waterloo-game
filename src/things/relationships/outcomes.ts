export type Outcome={
  kind:'opening'|'neutral'|'promise'|'withdraw'|'miss'|'cancel'|'help'|'move'|'warm'|'call'|'reply'|'visit'|
    'loan'|'partial'|'default'|'repay'|'redeem'|'forgive'|'insult'|'betrayal'|'dog'|'victim'|'witness'|
    'identify'|'retract'|'date'|'flirt'|'agree'|'breakup'|'apology'|'share'|'handoff'|'warning',
  actor:string,subject:string,minute:number,receipt:string,fact:string,encounter?:string,
  victim?:string,owner?:string,promise?:string,loan?:string,obligation?:string,message?:string,response?:string,
  dog?:string,damage?:string,observer?:string,ownerAtContact?:string,evidence?:string,identified?:boolean,
  ages?:[number,number],eligible?:boolean,related?:boolean,consent?:[boolean,boolean],interested?:[boolean,boolean]
}
export type Debt={id:string,ordinal:number,loan?:string,owner:string,paid?:boolean,defaulted?:boolean,closed?:string}
export type Book={imported:number,used:number[],debts:Debt[]}
export const emptyBook=():Book=>({imported:0,used:[],debts:[]})
export function page(book:Book,a:string,b:string,start:number,limit:number){
  const result:{key:string,ordinal:number}[]=[]
  const used=new Set(book.used)
  while(start<book.imported&&result.length<limit){
    start++
    if(!used.has(start))result.push({key:JSON.stringify([a,b,'import',start]),ordinal:start})
  }
  for(const d of book.debts){
    if(result.length===limit)break
    if(!d.closed&&d.ordinal>start)result.push({key:d.id,ordinal:d.ordinal})
  }
  return result
}

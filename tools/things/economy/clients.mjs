import {connect,account,cash,bank,catalogue} from '../../../src/things/economy/thing.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {boundary} from '../../../src/things/game-clock/calendar.ts'

export function clients(names){
  if(new Set(names).size!==72)throw Error('consumer list')
  const shop=account('cafe-o','till','shop'),employer=account('employer','chequing','payroll')
  const creditor=account('Waterloo','chequing','tickets'),utility=account('utility','chequing','bills')
  const instant=boundary('2026-12-19',720),start=boundary('2026-12-19',540)
  const results=[]
  for(const producer of names){
    const inv=createInventory(),ctrl=new AbortController(),cleanup=[]
    const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
    const instance=connect({signal:ctrl.signal,get:id=>id==='save-state'?store:inv,checkpoint(){},onCleanup:f=>cleanup.push(f)},
      {seed:[[shop,0],[employer,1000],[creditor,0],[utility,0]],authorize:()=>true,instant})
    const s=instance.service
    const meta={producer,instant,serial:1,actor:'player',reason:producer,place:'offsite'}
    const rev=id=>[id,s.wallet(JSON.parse(id)[0]).find(x=>x.id===id).revision]
    const tea=catalogue.find(x=>x.product==='tea'&&x.seller==='cafe-o')
    const quote=bad=>s.quote({merchant:'cafe-o',place:'Kitchener',lines:[{...tea,product:bad?'absent':'tea',quantity:1}]},
      {source:cash,till:shop,method:'cash'},instant)
    const assert=(v,reason)=>{if(!v)throw Error(producer+' '+reason)}
    function run(type,attempt,verify){
      const before=JSON.stringify(instance.save())
      const failed=attempt(true)
      assert(failed.status!=='committed'&&before===JSON.stringify(instance.save()),'invalid '+type)
      const result=attempt(false)
      assert(result.status==='committed'&&verify(),type+' '+result.status)
      results.push([producer,type])
    }
    try{
      if(/hud|banking|watcard|atm-and-bank/.test(producer)){
        assert(s.wallet('missing')==='missing'&&s.wallet('player').find(x=>x.id===cash).cents===4500,'reader')
        results.push([producer,'wallet'])
      }else if(/catalogue|rulebooks|merchandise|sales-sites/.test(producer)&&producer!=='job-catalogue'){
        assert(quote(true).status==='missing'&&quote(false).total===235,'quote')
        results.push([producer,'quote'])
      }else if(/employers|job-|performance-for-tips/.test(producer)){
        run('work',bad=>s.work({...meta,actor:'employer',expected:[rev(employer),bad?[bank,99]:rev(bank)],
          value:{worker:bank,employer,contract:'shift',shift:'morning',start,end:start+1800000}}),()=>s.balance(bank)===898)
      }else if(/housing|utilities|rental|real-estate|insurance/.test(producer)){
        run('bill',bad=>s.issue({...meta,expected:[rev(cash),rev(utility)],value:{creditor:bad?'absent':utility,
          debtor:cash,event:producer,city:'Kitchener',due:instant,charge:{usage:[{instant,litres:10000}]}}}),()=>s.obligations('player')[0].remaining===7030)
      }else if(/enforcement|inspection|city-services/.test(producer)){
        const fine=catalogue.find(x=>x.product==='overnight')
        run('ticket',bad=>s.issue({...meta,expected:[rev(cash),rev(creditor)],value:{creditor,debtor:cash,event:producer,
          city:bad?'':'Waterloo',due:instant,charge:{fine,offence:instant}}}),()=>s.obligations('player')[0].remaining===4200)
      }else if(/shop|market|vending|checkout|cafe|food|event-|crafting|firearm|crime-|home-furnishing|tickets-|buying-and-selling/.test(producer)){
        const id=itemId('probe','cup')
        inv.register('probe',1,{units:[{key:'cup',def:{kind:'tea',size:[90,90,140],mass:350,socket:'food'},
          place:{actor:'cafe-o',slot:'food'},owner:'cafe-o'}]})
        const delivery={producer:'probe',serial:1,actor:'cafe-o',minute:instant/60000,receipt:'economy',expected:{},
          changes:[{id,kind:'sell',place:{actor:'player',slot:'food'}}],sale:{seller:'cafe-o',buyer:'player',currency:'CAD',cents:235}}
        const expected=inv.preview(delivery).expected
        run('sale',bad=>{
          delivery.expected={...expected}
          if(bad)delivery.expected[id]++
          return s.settle({...meta,expected:[rev(cash),rev(shop)],value:{contact:true,quote:quote(false),delivery}})
        },()=>s.balance(cash)===4265&&inv.get(id).owner==='player')
      }else{
        run('transfer',bad=>s.transfer({...meta,legs:[{id:cash,revision:rev(cash)[1],cents:-100},
          {id:bad?account('absent','cash','purse'):shop,revision:0,cents:100}]}),()=>s.balance(cash)===4400&&s.balance(shop)===100)
      }
    }finally{ctrl.abort();for(const fn of cleanup.reverse())fn()}
  }
  return results
}

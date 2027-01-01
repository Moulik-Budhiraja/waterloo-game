import type {Row} from '../localized-text-system/messages.ts'

const items=['stool','bike','book'] as const
const english={stool:'folding stool',bike:'folding bike',book:'course book'}
const french={stool:'tabouret pliant',bike:'vélo pliant',book:'manuel'}
const each=<T extends Record<string,string>>(names:T,wrap:(name:string)=>string)=>
  ({select:'item',branches:{stool:wrap(names.stool),bike:wrap(names.bike),book:wrap(names.book)}}) as const
function goods<const K extends string>(key:K,context:string,en:(name:string)=>string,fr:(name:string)=>string){
  return {id:`classifieds-and-marketplace.${key}` as const,owner:'classifieds-and-marketplace',context:'Classifieds goods · '+context,
    channel:'interface',params:{item:items},'en-CA':each(english,en),'fr-CA':each(french,fr),status:'translated'} as const satisfies Row
}

export const classifiedsMessages=[
  goods('goods.pick-up','Pick up your own item from the ground',n=>'Pick up the '+n,n=>'Ramasser le '+n),
  goods('goods.put-down','Put down the item in your hands',n=>'Put down the '+n,n=>'Déposer le '+n),
  goods('goods.stow','Move the item in your hand to the backpack',n=>`Put the ${n} in your backpack`,n=>`Ranger le ${n} dans le sac à dos`),
  goods('goods.take-out','Move the item from the backpack to your hand',n=>`Take the ${n} out of your backpack`,n=>`Sortir le ${n} du sac à dos`),
  goods('goods.in-hand','Shown after buying an item into the hands',n=>`To put the ${n} down, press T or use your phone.`,
    n=>`Pour déposer le ${n}, appuyez sur T ou utilisez votre téléphone.`),
  goods('goods.on-ground','Shown after buying an item onto the ground',n=>`The ${n} is on the ground beside you.`,n=>`Le ${n} est par terre à côté de vous.`),
  {id:'classifieds-and-marketplace.sale.ground',owner:'classifieds-and-marketplace',context:'Classifieds sale · Pay and have the item put on the ground',
    channel:'interface',params:{amount:'price'},'en-CA':'Pay {amount}, put it on the ground beside me','fr-CA':'Payer {amount} et le faire déposer par terre à côté de moi',
    status:'translated'},
  {id:'classifieds-and-marketplace.sale.hands-full',owner:'classifieds-and-marketplace',context:'Classifieds sale · The player holds something else',
    channel:'interface',params:{},'en-CA':'Put down what you’re holding first','fr-CA':'Déposez d’abord ce que vous tenez',status:'translated'}
] as const satisfies readonly Row[]

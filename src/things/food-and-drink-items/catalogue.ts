import {freeze} from '../inventory-and-ownership/graph.ts'

export type XYZ=[number,number,number]
type Row=[string,XYZ,number,number,number,number|null,string,string]
// Millimetres in game axes, tare / net grams, portions, quality minutes.
// Position in this ledger is canonical. Printed abbreviations are artwork,
// never keys for stock, rights or price lookup.
const rows:Row[]=[
 ['coffee',[90,115,90],20,330,3,30,'Filter coffee|Latte|Hot tea|Cocoa','FILTER LATTE TEA COCOA'],
 ['bottle',[70,220,70],30,500,3,null,'Pop|Water|Ginger ale|Sports drink','POP WATER GINGER SPORT'],
 ['straw',[96,230,96],25,500,3,30,'Pearl milk tea|Mango fruit tea|Taro smoothie|Matcha latte','PEARL MANGO TARO MATCHA'],
 ['short',[66,122,66],15,355,3,null,'Canned tea|Cola|Energy drink|Alcohol-free lager','TEA COLA VOLT ZERO'],
 ['tall',[66,157,66],17,473,4,null,'Lager|Dark beer|Cider|Pale ale','LAGER DARK CIDER PALE'],
 ['pint',[90,165,90],320,568,4,30,'Light lager|Amber ale|Stout|Nonalcoholic draft','LIGHT AMBER STOUT ZERO'],
 ['roll',[82,190,82],16,340,4,120,'Shawarma|Burrito|Gyro|Falafel roll','WRAP BURRO GYRO BEAN'],
 ['takeout',[221,80,159],50,600,4,120,'Rice chicken|Fries chicken|Mixed chicken|Curd poutine','RICE FRIES MIX CURDS'],
 ['slice',[155,38,225],10,140,3,120,'Cheese|Pepperoni|Vegetable|Mushroom','CHEESE PEPPER VEG FUNGI'],
 ['wedge',[145,95,85],12,220,4,120,'Egg|Tuna|Smoked meat|Tomato and lettuce','EGG TUNA SMOKE FRESH'],
 ['pressed',[195,65,105],14,260,4,120,'Grilled cheese|Pesto chicken|Roast beef|Egg panini','MELT PESTO BEEF EGG'],
 ['burger',[155,120,155],15,285,4,120,'Beef|Crispy chicken|Black bean|Fish','BEEF CRISP BEAN FISH'],
 ['bowl',[190,100,190],45,605,4,120,'Pho|Biryani|Bibimbap|Chili','PHO RICE BOWL CHILI'],
 ['hinge',[146,66,120],20,300,4,1440,'Sushi|Fruit|Dumplings|Pasta salad','SUSHI FRUIT STEAM PASTA'],
 ['dome',[185,74,175],25,425,4,1440,'Caesar|Goat cheese|Bean|Cucumber','CAESAR GOAT BEAN CUCUM'],
 ['cone',[70,195,70],5,145,3,30,'Strawberry|Vanilla|Chocolate|Mango','BERRY CREAM CHOC MANGO'],
 ['bakery',[135,60,135],6,144,2,10080,'Cookie|Muffin|Fritter|Patty','CHIP MUFFIN GLAZE PATTY'],
 ['foil',[140,200,60],5,50,2,10080,'Chips|Popcorn|Pretzels|Plantain','CHIPS CORN KNOTS SALT'],
 ['bar',[120,22,45],3,45,2,10080,'Chocolate|Oat|Date|Protein','COCOA OAT DATE POWER'],
 ['carton',[95,235,95],40,1000,8,1440,'Milk|Oat drink|Juice|Chocolate milk','MILK OAT JUICE CHOC'],
 ['tub',[125,120,125],35,750,6,1440,'Yogurt|Cottage cheese|Hummus|Potato salad','CULTURE CURDS DIP SPUD'],
 ['tin',[76,112,76],45,398,4,null,'Beans|Peas|Peaches|Soup','BEANS PEAS PEACH SOUP'],
 ['produce',[120,120,120],2,300,4,1440,'Apple|Pear|Pepper|Tomato','APPLE PEAR PEPPER TOMATO'],
 ['frozen',[160,190,70],20,500,4,120,'Cassava|Peas|Dumplings|Mixed vegetables','ROOT PEAS STEAM MIX'],
 ['plate',[250,65,250],420,480,4,120,'Curry and rice|Eggs and toast|Pasta|Jollof and chicken','CURRY EGGS PASTA RICE']
]
export const anchor='https://www.anchorpackaging.com/wp-content/uploads/2024/02/AnchorBrochure_SafePinchJAN24.pdf'
export const study='design/specs/food-and-drink-items.md'
// Profile and line ordinals from the 19 December Stock spec. These are
// comparative values for this size only. No offer, tax decision or tender.
const stock:Record<string,[number,number,number]>={
 'tub-1':[1,3,599],'bottle-2':[2,1,200],'foil-1':[2,2,249],'bar-1':[2,4,199],
 'straw-2':[4,2,755],'straw-3':[4,4,795],'roll-1':[5,1,1100],'takeout-1':[5,2,1400],
 'takeout-2':[5,3,1400],'takeout-3':[5,4,1300],'tall-1':[7,1,350],'tall-3':[7,3,395],
 'coffee-3':[13,2,225],'bakery-2':[14,3,325],'produce-3':[17,3,179],
 'slice-1':[19,1,400],'burger-1':[20,1,800],'bowl-2':[25,2,1200],'bowl-3':[26,1,1499],
 'bowl-1':[27,1,1499],'roll-2':[28,1,1199],'bakery-1':[29,3,149]
}
export const families=freeze(rows.map(([form,size,tare,net,count,minutes,names,print],i)=>{
 const measured=form==='hinge'||form==='dome',drink=i<6||form==='carton'
 const round=i<7||['bowl','cone','tub','tin','produce','plate'].includes(form)
 const under=['takeout','slice','wedge','pressed','burger','bowl','hinge','dome','bakery','bar','plate'].includes(form)
 const fold=['roll','slice','wedge','pressed','burger','cone','bakery','foil','bar','frozen'].includes(form)
 const body=({coffee:102,bottle:170,straw:158,cone:104,carton:184,roll:106} as Record<string,number>)[form]??size[1]
 const radius=({coffee:39,straw:42,pint:39,cone:17,roll:41,tub:60} as Record<string,number>)[form]??size[0]/2
 const hands=form==='plate'?2:1
 const provenance={size:{source:measured?anchor:form==='bottle'?'design/specs/shop-merchandise-generator.md':study,
  date:measured?'2024-01':'2026-12-19',mmPerUnit:measured?10:1,inferred:!measured},
  defaults:{source:study,date:'2026-12-19',inferred:true,units:'g, mm, minutes, CAD cents'}}
 return names.split('|').map((name,variant)=>{
  const key=form+'-'+(variant+1),alcohol=form==='tall'||form==='pint'&&variant<3
  const meal=minutes===120&&form!=='frozen',raw=form==='frozen'
  const seed=stock[key]
  const effect=raw?'none':alcohol?'alcohol':name==='Water'?'water':
   ['Filter coffee','Latte','Energy drink'].includes(name)?'stamina':meal?'meal':'minor'
  return {key,form,variant,name,print:print.split(' ')[variant],size,tare,net,count,minutes,
   opened:minutes??(form==='tin'?1440:120),round,drink,under,fold,body,radius,hands,raw,effect,
   caffeineMg:null,abv:alcohol?null:0,revision:1,provenance,
   reference:{currency:'CAD',unit:'serving',cents:seed?.[2]??(form==='pint'?799:meal?1100:300),estimated:true,trade:false,
    source:seed?'design/specs/shop-stock-and-assortment.md':study,profile:seed?.[0]??null,line:seed?.[1]??null,date:'2026-12-19'}}
 })
}))
export type Recipe=typeof families[number][number]
export const recipes=freeze(families.flat())
export const folded:XYZ=[65,30,45]
export function portion(net:number,count:number,left:number,tare=0,children=0){
 if(![net,count,left,tare,children].every(Number.isSafeInteger)||count<1||count>65535||net<count||
    left<0||left>count||tare<0||children<0||!Number.isSafeInteger(tare+net+children))throw Error('Invalid serving mass or count')
 const remaining=Number(BigInt(net)*BigInt(left)/BigInt(count))
 return {remaining,gross:tare+remaining+children,cut:count-left,fraction:remaining/net}
}
export function physical(r:Recipe,left:number){
 const mass=portion(r.net,r.count,left,r.tare),size=!left&&r.fold?folded:r.size
 const [w,h,d]=size,under=r.under||size===folded
 const x=under?w/2-25:r.radius,grip:XYZ=[x,under?0:r.body/2,r.form==='slice'&&left?-67:0]
 return freeze({...mass,size,under,grip,hands:r.hands,pearls:r.key==='straw-1'?9*left:0,
  support:[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]],
  bounds:[[-w/2,0,-d/2],[w/2,h,d/2]],actions:left&&!r.raw?[r.drink?'sip':'bite']:[]})
}
export type Section=[number,number,number] // cumulative ml, height and inner radius in mm
export function fill(curve:Section[],fraction:number){
 const end=curve.at(-1)!,ml=end[0]*Math.max(0,Math.min(1,fraction))
 const i=curve.findIndex(([v])=>v>=ml)
 if(i<=0)return curve[i===0?0:curve.length-1][1]
 const [v,a]=curve[i-1],[w,b]=curve[i]
 return a+(b-a)*(ml-v)/(w-v)
}
export const baseline=freeze({
 coffee:[300,3,'coffee-1'],drink:[200,3,'bottle-1'],tea:[500,3,'straw-1'],meal:[1100,4,'roll-1'],
 snack:[300,2,'bakery-1'],pizza:[400,3,'slice-1'],burger:[800,4,'burger-1'],bowl:[1200,4,'bowl-2'],
 cone:[400,3,'cone-1'],rocks:[1400,4,'takeout-1'],sticks:[1400,4,'takeout-2'],half:[1300,4,'takeout-3']
} as const)
export type VenuePoint={id:number,level:number,xyz:number[],product:keyof typeof baseline}
// No translated text or proximity join. Keys are from the 13 Dec extract,
// snapped to a millimetre. Unfitted menu lines stay with the original owner.
export function pointId(p:VenuePoint){
 return [p.id,p.level,Math.round(p.xyz[0]*1000),Math.round(p.xyz[2]*1000),p.product].join('/')
}
const points:Record<string,string>={
 '43250627/1/-263972/-220932/meal':'roll-1','626283190/1/259142/-192423/meal':'roll-1',
 '225058918/1/289031/839724/meal':'hinge-1','553610429/1/532111/-340920/snack':'hinge-3',
 '800167150/1/469321/-276504/meal':'hinge-3','2100256001/1/390130/-418006/snack':'hinge-3',
 '2100280112/1/503366/-633101/bowl':'bowl-2','2100280102/1/533306/-581149/snack':'foil-4',
 '2100250005/1/425371/-355605/meal':'plate-1','1246717243/1/-449917/109319/tea':'coffee-3',
 '43250618/1/-302862/106881/tea':'coffee-3',
 '39606010/1/384322/-245796/bowl':'bowl-2','39606016/1/381271/-336386/drink':'bottle-3',
 '39606026/1/339139/-259364/bowl':'bowl-3','39606036/1/328341/-303244/meal':'roll-2',
 '43250627/1/-259474/-228057/meal':'roll-2','43250608/1/-358673/246878/snack':'wedge-1',
 '109829663/1/795255/631698/snack':'bakery-2','143668911/1/483496/507246/snack':'bakery-1',
 '553610430/1/471947/-264335/pizza':'slice-2','555850422/1/472935/-293515/bowl':'bowl-1',
 '555850424/1/560698/-322282/drink':'short-1','13336950046/1/353137/945802/burger':'burger-2',
 '2100330003/1/266104/-660007/tea':'straw-4','2100330002/1/265412/-650839/tea':'straw-1',
 '2100203001/1/650419/-278147/tea':'straw-1','2100203001/1/646838/-275368/drink':'straw-2',
 '2100203001/1/655089/-272416/meal':'roll-3','2100203002/1/840935/-367641/snack':'takeout-4',
 '2100280102/1/531913/-583751/meal':'plate-4','2100256001/1/391932/-414678/bowl':'bowl-3',
 '2100256005/1/405835/-392481/snack':'hinge-1',
 '39606058/1/266202/-261895/meal':'roll-1','39606058/1/261673/-259420/sticks':'takeout-2',
 '39606058/1/262979/-260130/rocks':'takeout-1','39606058/1/264685/-261063/half':'takeout-3'
}
export function legacy(code:keyof typeof baseline,point?:VenuePoint,refill=false){
 const [cents,count,generic]=baseline[code]
 if(refill&&code!=='drink')throw Error('Invalid refill')
 if(point&&point.product!==code)throw Error('Wrong offer')
 const exact=point&&points[pointId(point)]
 const key=refill?'bottle-2':exact??generic
 const inferred=!refill&&(!exact||['wedge-1','burger-2','takeout-4','coffee-3','foil-4','hinge-3'].includes(key))
 return freeze({key,count,cents:refill?0:cents,refill,inferred})
}

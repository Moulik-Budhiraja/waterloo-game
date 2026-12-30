import type {Pattern,Row} from '../localized-text-system/messages.ts'

// Names for every kind of stock, where it comes from and what it can become.
// Branch names are the catalogue's own slugs without their hyphens.
type Lines=Readonly<Record<string,readonly [en:string,fr:string]>>
export const camel=(id:string)=>id.replace(/-([a-z0-9])/g,(_,c:string)=>c.toUpperCase())
function message<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`crafting-materials.${key}` as const,owner:'crafting-materials',context:'Materials · '+context,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const kinds=<const T extends Lines>(lines:T)=>Object.keys(lines).map(camel) as readonly string[]
const branches=(lines:Lines,i:0|1,end:string):Pattern=>({select:'kind',branches:Object.fromEntries(Object.entries(lines).map(([id,line])=>[camel(id),line[i]+end]))})
function named<const K extends string,const P extends Row['params']>(key:K,context:string,lines:Lines,params:P,en='',fr=en){
  return message(key,context,{kind:kinds(lines),...params},branches(lines,0,en),branches(lines,1,fr))
}
const length={length:'count'} as const,grams={grams:'count'} as const

const board:Lines={
  'eastern-white-pine':['eastern white pine board','planche de pin blanc'],
  'white-spruce':['white spruce board','planche d’épinette blanche'],
  'douglas-fir':['Douglas fir board','planche de douglas'],
  'yellow-poplar':['yellow poplar board','planche de tulipier'],
  'yellow-birch':['yellow birch board','planche de bouleau jaune'],
  'sugar-maple':['sugar maple board','planche d’érable à sucre'],
  'white-oak':['white oak board','planche de chêne blanc'],
  'black-walnut':['black walnut board','planche de noyer noir']
}
const panel:Lines=Object.fromEntries(Object.entries(board).map(([id,[en,fr]])=>
  [id,[en.replace(/ board$/,' faced plywood'),fr.replace(/^planche d/,'contreplaqué à face d')]]))
export const materialMessages=[
  named('name.lumber','solid board',board,length,', {length} × 100 × 20 mm'),
  named('name.plywood','plywood panel',panel,length,', {length} × 200 × 3 mm'),
  named('name.metal','flat metal',{'mild-steel':['mild steel strip','bande d’acier doux'],aluminium:['aluminium strip','bande d’aluminium']},length,', {length} × 50 × 2 mm'),
  named('name.wire','bare wire',{copper:['bare copper wire','fil de cuivre nu']},length,', 1 mm², {length} mm'),
  named('name.plastic','plastic sheet',{acrylic:['clear acrylic sheet','feuille d’acrylique transparent'],hdpe:['opaque HDPE sheet','feuille de PEHD opaque'],
    polycarbonate:['clear polycarbonate sheet','feuille de polycarbonate transparent']},length,', {length} × 100 × 2 mm'),
  named('name.filament','printer filament',{pla:['PLA filament','filament PLA'],petg:['PETG filament','filament PETG'],'tpu-95a':['TPU 95A filament','filament TPU 95A']},
    grams,', 1.75 mm, {grams} g',', 1,75 mm, {grams} g'),
  named('name.fabric','cloth',{'cotton-plain-weave':['plain weave cotton','toile de coton unie'],'polyester-knit':['polyester knit','tricot de polyester'],
    'cotton-denim':['cotton denim','denim de coton'],'cotton-canvas':['cotton canvas','grosse toile de coton']},length,', {length} × 200 mm'),
  named('name.glass','glass sheet',{thin:['thin clear float glass, 2 mm thick','verre flotté transparent mince, 2 mm d’épaisseur'],
    thick:['thick clear float glass, 4 mm thick','verre flotté transparent épais, 4 mm d’épaisseur']},length,', {length} × 100 mm'),
  named('name.food','ingredient',{flour:['flour','farine'],oats:['oats','flocons d’avoine'],rice:['rice','riz'],sugar:['sugar','sucre'],milk:['milk','lait'],
    butter:['butter','beurre'],apple:['apple','pomme'],carrot:['carrot','carotte'],pear:['pear','poire'],tomato:['tomato','tomate'],potato:['potato','pomme de terre'],
    cheddar:['cheddar','cheddar'],lentils:['lentils','lentilles'],chicken:['chicken','poulet'],mushroom:['mushroom','champignon'],
    'maple-syrup':['maple syrup','sirop d’érable']},grams,', {grams} g'),
  named('name.battery','battery',{'aa-alkaline':['AA alkaline battery, 1.5 V','pile alcaline AA, 1,5 V'],'aaa-alkaline':['AAA alkaline battery, 1.5 V','pile alcaline AAA, 1,5 V'],
    'rechargeable-aa':['rechargeable AA battery, 1.2 V','pile AA rechargeable, 1,2 V'],
    'vehicle-lead-acid':['vehicle lead acid battery, 12 V','batterie de véhicule au plomb, 12 V']},grams,', {grams} g'),
  named('name.motor','motor',{'micro-gearmotor':['micro gearmotor, 6 V','micromoteur à engrenages, 6 V'],'fan-motor':['fan motor, 5 V','moteur de ventilateur, 5 V'],
    'drive-motor':['drive motor, 12 V','moteur d’entraînement, 12 V'],'precision-gearmotor':['precision gearmotor, 6 V','motoréducteur de précision, 6 V']},grams,', {grams} g'),
  named('name.board','circuit board',{timer:['timer board, 5 V','carte de minuterie, 5 V'],controller:['controller board, 5 V','carte de commande, 5 V'],
    'motor-driver':['motor driver board, 3.3 V','carte de pilotage de moteur, 3,3 V'],'data-logger':['data logger board, 3.3 V','carte d’enregistrement de données, 3,3 V']},grams,', {grams} g'),
  named('name.surplus','sensor',{'optical-encoder':['optical encoder','codeur optique'],'load-cell':['load cell','capteur de charge'],
    'distance-sensor':['distance sensor','capteur de distance'],'thermal-array':['thermal array','matrice thermique']},grams,', {grams} g'),
  named('source.name','where stock comes from',{
    'lumber-yard':['lumber yard','cour à bois'],'construction-remnants':['construction remnants','restes de construction'],
    'dismantled-furniture':['dismantled solid furniture','meubles massifs démontés'],'processed-timber':['processed timber','bois débité'],
    'panel-furniture':['panel furniture','meubles en panneaux'],'maker-offcuts':['maker space offcuts','retailles d’atelier collaboratif'],
    'wreck-body':['wrecked vehicle body','carrosserie d’épave'],'wreck-harness':['wrecked vehicle wiring','câblage d’épave'],'wreck-battery':['wrecked vehicle battery bay','logement de batterie d’épave'],
    'appliance-salvage':['old appliances','vieux électroménagers'],'metal-shop':['metal shop','atelier de métal'],'electronics-salvage':['old electronics','vieux appareils électroniques'],
    'hardware-store':['hardware store','quincaillerie'],'printing-room':['3D printing room','salle d’impression 3D'],'specialist-supplier':['specialist supplier','fournisseur spécialisé'],
    'textile-shop':['fabric shop','magasin de tissus'],'sewing-room':['sewing room','salle de couture'],'dismantled-garment':['old clothing','vieux vêtements'],
    glazier:['glazier','vitrerie'],'recovered-cabinet':['recovered glass cabinet','vitrine récupérée'],grocer:['grocery store','épicerie'],market:['market','marché'],garden:['garden','jardin'],
    'handheld-electronics':['handheld electronics','petits appareils électroniques'],'auto-supplier':['auto parts store','magasin de pièces d’auto'],
    'toy-salvage':['old toys','vieux jouets'],'auto-salvage':['salvaged drive assembly','ensemble d’entraînement récupéré'],'electronics-supplier':['electronics store','magasin d’électronique'],
    'device-salvage':['old devices','vieux dispositifs'],'lab-leftovers':['lab leftovers','surplus de laboratoire'],'design-team-leftovers':['design team leftovers','surplus d’équipe de conception']
  },{}),
  named('use.name','what stock can become',{
    shelves:['shelves','étagères'],handles:['handles','poignées'],frames:['frames','cadres'],signs:['signs','enseignes'],'case-panels':['case panels','panneaux de boîtier'],
    brackets:['brackets','supports'],jumpers:['jumper wires','fils de liaison'],coils:['coils','bobines'],covers:['covers','couvercles'],templates:['templates','gabarits'],
    'printed-cases':['printed cases','boîtiers imprimés'],'flexible-feet':['flexible feet','pieds souples'],patches:['patches','pièces de tissu'],clothing:['clothing','vêtements'],bags:['bags','sacs'],
    'picture-fronts':['picture fronts','vitres de cadre'],panes:['window panes','carreaux de fenêtre'],batter:['batter','pâte à frire'],porridge:['porridge','gruau'],bowls:['bowls','bols-repas'],
    desserts:['desserts','desserts'],sauces:['sauces','sauces'],fillings:['fillings','garnitures'],soup:['soup','soupe'],lights:['lights','lampes'],controllers:['controllers','commandes'],
    'vehicle-builds':['vehicle builds','véhicules fabriqués'],'moving-toys':['moving toys','jouets mobiles'],'cooling-fans':['cooling fans','ventilateurs'],carts:['carts','chariots'],
    'positioning-rigs':['positioning rigs','bancs de positionnement'],'timed-lights':['timed lights','lampes à minuterie'],'programmable-toys':['programmable toys','jouets programmables'],
    'powered-wheels':['powered wheels','roues motorisées'],'recording-instruments':['recording instruments','instruments enregistreurs'],'wheel-counters':['wheel counters','compte-tours'],
    scales:['scales','balances'],'parking-aids':['parking aids','aides au stationnement'],'heat-maps':['heat maps','cartes thermiques']
  },{})
]

import type {Definition} from '../inventory-and-ownership/graph.ts'

// Everyday, specialist and hard-to-get stock. Each row is ID, grams, size in
// millimetres and what it is made of, then where it comes from. A common row
// names a shop and a salvage source, and both kinds exist in either city.
export type Channel={kind:'retail'|'salvage'|'specialist'|'constrained'|'made',city:'waterloo'|'kitchener',from:string}
export type Stock={id:string,rarity:'common'|'uncommon'|'rare',mass:number,size:Definition['size'],material:string,sources:string[]}
const common=`
softwood-board 1200 900x140x19 pine|hardware store|broken pallet
hardwood-board 1800 900x120x20 maple|lumber retailer|discarded table
plywood-sheet 2500 1000x600x12 plywood|lumber retailer|construction offcuts
hardwood-dowel 150 600x16x16 birch|craft store|broken clothes rack
softwood-post 3000 1000x89x89 cedar|lumber retailer|old fence
crate-slat 500 900x90x15 spruce|garden centre|grocery crate
screw-box 200 120x80x40 steel|hardware store|yard sale toolbox
wood-glue 150 160x50x50 glue|hardware store|cleared-out garage
paint-can 400 100x100x110 paint|hardware store|leftover house paint
steel-sheet 1500 500x300x1 steel|metal retailer|discarded washing machine
steel-tube 1800 1000x32x32 steel|hardware store|old bed frame
aluminium-sheet 800 500x300x2 aluminium|hardware store|scrapped trailer siding
flat-bar 900 900x25x5 steel|hardware store|scrap shelving
steel-rod 500 900x10x10 steel|hardware store|old oven rack
bolt-box 250 120x80x40 steel|hardware store|yard sale toolbox
bearing-set 120 80x60x20 steel|skate shop|worn-out skateboard
acrylic-sheet 700 600x400x3 acrylic|plastics retailer|sign shop offcuts
thin-birch-ply 400 600x300x3 birch-ply|craft store|school project leftovers
cardboard-sheet 300 1000x700x4 cardboard|moving supply store|appliance box
leather-offcut 200 300x200x2 leather|craft store|worn-out jacket
foam-sheet 100 600x400x6 eva-foam|craft store|appliance packaging
pla-bundle 250 180x180x40 pla|electronics retailer|print room leftovers
print-scrap 250 200x200x60 petg-scrap|maker supply store|failed prints
insert-pack 20 60x40x15 brass-insert|hardware store|scrapped laptop
wire-bundle 80 150x100x30 copper|electronics retailer|scrapped lamp
led-strip 60 200x60x10 led|electronics retailer|broken monitor
battery-pack 180 120x70x30 alkaline|convenience store|unused emergency kit
small-motor 120 60x35x35 small-motor|hobby store|broken toy
speaker-driver 200 100x100x45 speaker|electronics retailer|broken radio
controller-board 60 100x60x15 controller|electronics retailer|old student project
switch-kit 40 100x60x20 switches|electronics retailer|scrapped appliance
plug-cord 250 200x120x40 mains-cord|hardware store|scrapped appliance
project-box 150 150x100x50 abs|electronics retailer|scrapped router
cotton-cloth 300 400x300x20 cotton|fabric store|old bedsheet
denim-cloth 500 400x300x30 denim|fabric store|worn-out jeans
canvas-cloth 600 400x300x40 canvas|fabric store|old tent
fleece-cloth 350 400x300x50 fleece|fabric store|old blanket
wool-yarn 200 200x120x100 wool|yarn shop|unravelled sweater
thread-spool 30 50x40x40 thread|fabric store|inherited sewing box
zipper-set 40 250x60x10 zipper|fabric store|worn-out jacket
webbing-strap 150 250x100x40 nylon-webbing|outdoor store|old backpack
batting-roll 250 400x250x150 polyester-fill|fabric store|old pillow
flour-bag 500 200x130x80 flour|grocery store|community food cupboard
oat-bag 400 220x140x80 oats|grocery store|community food cupboard
rice-bag 500 200x130x60 rice|grocery store|community food cupboard
noodle-pack 400 260x120x60 noodles|grocery store|community food cupboard
bean-can 400 80x80x110 beans|grocery store|community food cupboard
sugar-bag 250 150x90x60 sugar|grocery store|community food cupboard
spice-mix 40 100x40x40 spice|grocery store|roommate leaving town
egg-carton 360 290x100x70 egg|grocery store|end-of-day market stall
milk-carton 500 200x70x70 milk|grocery store|cafe closing for the day
cheese-block 250 120x80x40 cheese|grocery store|end-of-day market stall
vegetable-bag 600 300x200x120 vegetables|grocery store|community garden surplus
fruit-bag 600 300x200x120 fruit|grocery store|backyard tree surplus
tofu-block 350 130x90x50 tofu|grocery store|end-of-day market stall
bread-loaf 500 280x120x120 bread|bakery|bakery at closing time
chicken-pack 500 230x160x50 chicken|grocery store|reduced-to-clear shelf
bicycle-frame 3000 1000x600x120 bicycle-frame|bicycle shop|scrapped bicycle
bicycle-wheel 1500 680x680x60 bicycle-wheel|bicycle shop|scrapped bicycle
cable-set 120 200x150x20 brake-cable|bicycle shop|scrapped bicycle
skate-deck 1200 800x210x15 skate-deck|skate shop|worn-out skateboard
truck-set 800 200x150x80 skate-truck|skate shop|worn-out skateboard
caster-set 600 200x150x80 caster|hardware store|broken office chair
rope-coil 400 250x250x80 rope|hardware store|old clothesline
foam-block 300 500x400x100 foam|fabric store|discarded cushion
inner-tube 150 200x120x40 rubber|bicycle shop|punctured tire
`,uncommon=`
walnut-board 2200 900x140x22 walnut|specialty hardwood dealer
spring-steel 700 600x50x4 spring-steel|blacksmithing supplier
brass-bar 900 300x40x10 brass|locksmith supplier
mirror-acrylic 600 600x400x3 mirror-acrylic|sign making supplier
anodized-plate 500 300x200x3 anodized|engraving supplier
flexible-filament 250 180x180x40 tpu|3D printing specialist
clear-resin 300 200x80x80 resin|3D printing specialist
solar-panel 150 250x180x10 solar-cell|solar installer
radio-module 40 60x40x10 radio|electronics specialist
lithium-pack 400 150x80x40 lithium|battery specialist
servo-set 160 120x80x40 servo|robotics specialist
waxed-canvas 700 400x300x40 waxed-canvas|outdoor fabric supplier
ripstop-nylon 250 300x200x40 ripstop|outdoor fabric supplier
reflective-tape 60 100x100x30 reflective|safety equipment supplier
fish-fillet 400 250x120x30 fish|fish counter
maple-syrup 350 180x70x70 maple-syrup|maple producer at a market
fresh-herbs 60 200x100x40 herbs|herb grower at a market
hub-motor 2800 250x250x130 hub-motor|e-bike shop
`,rare=`
cherry-burl 2500 350x300x120 cherry-burl|storm-felled cherry tree, once its owner agrees to part with the burl
piano-maple 2200 1000x200x20 figured-maple|retired piano, once its restorer releases the soundboard
damascus-billet 1200 250x60x20 damascus|billet made to order by a working bladesmith
titanium-plate 900 300x200x4 titanium|student race team surplus, with team access
carbon-plate 500 400x300x3 carbon-fibre|student race team surplus, with team access
heritage-slate 900 400x250x8 slate|slate roof under replacement, with the roofer's permission
carbon-filament 250 180x180x40 carbon-petg|sealed spool from a student team, with team access
castable-resin 300 200x80x80 castable-resin|unopened bottle from a closing dental lab
distance-scanner 300 100x100x50 lidar|intact robot vacuum with a working turret
thermal-sensor 60 50x40x20 thermal|intact building inspection camera
flight-gyro 80 50x50x15 gyro|intact camera drone
merino-fleece 300 350x250x120 merino|one flock's fleece at spring shearing
vintage-silk 200 300x250x20 silk|intact vintage silk dress
fire-cloth 300 350x250x30 aramid|expired turnout gear released by its fire station
wild-mushrooms 200 200x150x80 wild-mushroom|guided forage with an experienced picker
saffron-tin 5 50x40x15 saffron|grower's autumn harvest, reserved ahead
reserve-cheddar 250 120x80x40 reserve-cheddar|cheesemaker's oldest wheel, cut on request
scooter-motor 2600 250x250x130 scooter-motor|intact electric scooter sold by its owner
carbon-tube 900 1000x40x40 carbon-tube|student race team surplus, with team access
`
const rows=(text:string,rarity:Stock['rarity'])=>text.trim().split('\n').map((line):Stock=>{
  const [head,...sources]=line.split('|'),[id,mass,size,material]=head.split(' ')
  return {id,rarity,mass:+mass,size:size.split('x').map(Number) as Definition['size'],material,sources}
})
export const stock=[...rows(common,'common'),...rows(uncommon,'uncommon'),...rows(rare,'rare')]
export function channels({rarity,sources}:{rarity:Stock['rarity'],sources:readonly string[]}):Channel[]{
  return sources.flatMap(from=>(['waterloo','kitchener'] as const).map((city):Channel=>({city,from,
    kind:rarity==='uncommon'?'specialist':rarity==='rare'?'constrained':/(store|retailer|supplier|shop|centre|bakery)$/.test(from)?'retail':'salvage'})))
}

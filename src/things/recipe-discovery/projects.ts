import {titles,stockNames,verbs,terms} from '../crafting-interface/french.ts'
import type {Crafting,Product} from '../crafting-system/index.ts'
import {forbidden} from '../crafting-system/catalogue.ts'
import {key} from '../inventory-and-ownership/index.ts'
export const lamp='bike-tail-light',rover='inspection-rover'
export function transcript(product:string,fr=false){
  if(product===rover)return fr?['Voici le support du capteur.','Emboîtez le télémètre.','Alignez la fiche du moteur sur le repère.','Vérifiez le pivotement du capteur.']:
    ['Start with the sensor carrier.','Seat the distance scanner.','Match the motor plug to the keyed header.','Test the scanner pivot.']
  return fr?['La bande DEL repose sur la carte.','Placez la lentille rouge sur la bande.','Reliez les contacts au bloc-piles.','Essayez le bouton latéral.']:
    ['The LED strip sits on the board.','Fit the red ribs over the strip.','Join the strip contacts to the pack lead.','Test the side switch.']
}

export const teams=new Map([['carbon-drone-frame','aerial'],['inspection-rover','robotics'],['delivery-robot','autonomy']])
export const subjects=['wood','printing','metal','electronics','digital','textiles','cooking']
const subjectsFr:Record<string,string>={wood:'bois',printing:'impression 3D',metal:'métal',electronics:'électronique',
  digital:'fabrication numérique',textiles:'textile',cooking:'cuisine',aerial:'robotique aérienne',robotics:'robotique',autonomy:'autonomie'}
export const subjectName=(id:string,fr:boolean)=>fr?subjectsFr[id]??id:id
export const joints=new Map([[lamp,'emitter'],['desk-fan','motor lead'],['portable-radio','speaker terminals'],
  ['alarm-clock','drive'],['line-following-robot','motor header'],['doorbell','chime connection']])
export const publicDesign=(p:Product)=>!teams.has(p.id)&&!forbidden(p)&&!!p.routes[0]?.slots.length
export function catalogue(c:Crafting){
  const ids=new Set(c.requirements('player').map(r=>r.product))
  return [...ids].sort().map(id=>c.result(id)!)
}
const label=(s:string)=>s.replaceAll('-',' ')
const kitchen:Record<string,[string,string,string,string]>={
  Mix:['bowl','Fold from the bottom until the ingredients are evenly distributed.','bol','Mélangez en soulevant les ingrédients du fond.'],
  Boil:['pot','Stir along the bottom as the liquid thickens.','casserole','Remuez le fond quand le liquide épaissit.'],
  Fry:['pan','Leave space between portions so the edges can brown.','poêle','Espacez les portions pour faire dorer les bords.'],
  Toast:['tray','Turn the pieces to crisp the second side.','plaque','Retournez les morceaux pour griller les deux côtés.'],
  Bake:['oven tray','Space the portions evenly so the centre sets with the edges.','plaque','Espacez les portions pour obtenir une cuisson uniforme.'],
  Blend:['blender jar','Blend in short pulses until the mixture holds together.','bol du mélangeur','Mélangez par impulsions pour lier la préparation.'],
  Steam:['steamer basket','Leave gaps for the steam to reach each fold of the wrapper.','panier vapeur','Laissez passer la vapeur entre les plis.']
}
const technique:Record<string,[string,string]>={
  wood:['Mark across the grain first. Work back to the line and smooth the edge.','Tracez le repère en travers du fil et lissez le bord.'],
  printing:['Lay the broad face flat. Check that the first layer holds at both corners.','Posez la face large à plat et vérifiez les coins de la première couche.'],
  textiles:['Match the edges and secure the last loop before pulling on the seam.','Alignez les bords et arrêtez la dernière boucle avant de tirer sur la couture.'],
  electronics:['Match the terminals with power disconnected. Check the connection before testing.','Hors tension, alignez les bornes et vérifiez le raccord.'],
  metal:['Align the two witness marks. Check the fit against the straight edge.','Alignez les deux repères et vérifiez l’ajustement à la règle.'],
  digital:['Set the origin at the stock corner. Check the outline against the usable area.','Placez l’origine au coin et vérifiez le contour dans la zone utile.'],
  aerial:['Centre the flight plate between the arms. Align both mounting holes.','Centrez la plaque entre les bras et alignez les trous.'],
  autonomy:['Seat the sensor bar between the drive mounts. Keep the lenses clear.','Placez les capteurs entre les supports du moteur et dégagez les lentilles.']
}
export function title(p:Product,fr=false){return fr?titles[p.id]??p.name:p.name}
function materials(p:Product,fr:boolean){
  return p.routes[0].slots.map(s=>fr?stockNames[String(s.require.form)]??stockNames[s.id.replace(/-\d+$/,'')]??s.name:s.name)
}
export function instructions(p:Product,fr=false){
  const r=p.routes[0],parts=materials(p,fr).join(' → ')
  const tools=r.needs.map(n=>fr?terms[n.capability]??label(n.capability):label(n.capability)).join(' + ')
  if(p.id===lamp||p.id===rover)return transcript(p.id,fr)
  const food=r.discipline==='cooking'&&kitchen[r.verb]
  if(food)return fr?['Préparez le matériel · '+food[2], 'Ajoutez dans cet ordre · '+parts,food[3],title(p,true)+' · '+p.effect.portions+' portion(s)']:
    ['Set out a '+food[0]+'.','Add in order · '+parts,food[1],p.name+' · '+p.effect.portions+' serving(s)']
  const joint=technique[teams.get(p.id)??r.discipline]??[
    'Match the order of the parts to the procedure. Check the finished result.',
    'Suivez l’ordre des pièces et vérifiez le résultat final.']
  const target=label(p.effect.on),effect=label(p.effect.field)
  return fr?['Préparez le poste · '+tools,'Dans cet ordre · '+parts,joint[1],
    'Essai · '+label(p.use)+' → '+target+' → '+effect]:
    ['Set up the station · '+tools,'Lay out in order · '+parts,joint[0],
      'Test · '+label(p.use)+' → '+target+' → '+effect]
}
export function article(p:Product,fr=false){
  const r=p.routes[0]
  const tools=r.needs.map(n=>fr?terms[n.capability]??label(n.capability):label(n.capability))
  const verb=fr?verbs[r.verb]??r.verb:r.verb
  return [verb+' · '+tools.join(' + '),materials(p,fr).join(' + ')+' → '+title(p,fr),...instructions(p,fr)]
}
export function search(c:Crafting,query:string){
  const terms=label(query).trim().toLowerCase().split(/\s+/)
  return catalogue(c).filter(p=>{
    if(!publicDesign(p))return false
    const r=p.routes[0]
    const words=[p.name,title(p,true),...materials(p,true),p.use,p.effect.field,p.effect.on,r.discipline,subjectName(r.discipline,true),r.verb,...r.slots.flatMap(s=>[s.name,...typeof s.require.material==='string'?[s.require.material]:[]])].map(label).join(' ').toLowerCase()
    return terms.every(term=>words.includes(term))
  })
}

export type Reading={
  owner:string,copy:string,product:string,revision:number,actor:string,
  access:()=>boolean,foreground:()=>boolean,pose?:(opening:number)=>void,release?:()=>void
}
export type Medium='plan'|'manual'|'class'
export const local='project-lesson'
export const pageKey=(kind:Medium,owner:string,copy:string,product:string)=>key(kind,key(owner,copy,product))

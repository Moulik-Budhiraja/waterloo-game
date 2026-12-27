import type {Pattern,Row} from '../localized-text-system/messages.ts'

function message<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`laser-cutting-and-cnc.${key}` as const,owner:'laser-cutting-and-cnc',context:'Laser · '+context,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

const issues={
  limit:['Eight corners maximum','Huit sommets maximum'],open:['Join the first point','Rejoindre le premier point'],
  border:['Leave 20 mm at edges','Laisser 20 mm au bord'],short:['Edge under 20 mm','Segment de moins de 20 mm'],
  duplicate:['Duplicate corner','Sommet répété'],cross:['Edges cross','Segments croisés'],
  convex:['Keep corners convex','Garder les angles convexes'],angle:['Use 45–135° corners','Angles de 45 à 135°'],
  bed:['Sheet too large · Try CPH','Feuille trop grande · Essayer CPH'],stock:['Missing sheet','Feuille manquante'],
  tools:['Check tool size or power','Vérifier outil ou alimentation'],permission:['Access required','Accès requis'],
  hands:['Free your hands','Libérer les mains'],authority:['Check owner','Vérifier le propriétaire'],
  material:['Material not approved','Matériau non approuvé'],power:['Restore power','Rétablir le courant'],
  floor:['Wrong floor','Mauvais étage'],reach:['Move closer','Approchez-vous'],blocked:['Blocked','Accès bloqué'],
  actor:['Hands busy','Mains occupées'],mass:['Insufficient stock','Matière insuffisante'],
  sweep:['Obstructed path','Trajectoire bloquée'],guard:['Close lid','Fermer le capot'],
  extraction:['Extraction stopped','Aspiration arrêtée'],output:['Clear the shelf','Libérer la tablette'],
  busy:['Machine busy','Machine occupée'],closed:['Check access','Vérifier l’accès'],save:['Save failed','Échec de sauvegarde'],
  stale:['Review new terms','Vérifier les changements'],invalid:['Check drawing','Vérifier le dessin']
} as const
type Issue=keyof typeof issues
export const issueCode=(reason:string)=>Object.hasOwn(issues,reason)?reason as Issue:'invalid'
const issuePattern=(i:0|1):Pattern=>({select:'reason',branches:Object.fromEntries(Object.entries(issues).map(([id,text])=>[id,text[i]]))})
const materials=['birch','acrylic','card'] as const
const byMaterial=(birch:string,acrylic:string,card:string):Pattern=>({select:'material',branches:{birch,acrylic,card}})
const dimensions={width:'decimal',depth:'decimal'} as const
const sheet={...dimensions,thickness:'decimal',mass:'count'} as const
const unit={stock:'literal',owner:'literal'} as const
const saved={slot:'count',revision:'count'} as const
const score={quality:'count',points:'count'} as const

export const laserMessages=[
  message('menu.title','Choose a laser drawing',{},'Laser drawings','Dessins de découpe'),
  message('menu.scraper','Product name',{},'Dough scraper','Coupe-pâte'),
  message('menu.undo','Remove last edit',{},'Undo','Annuler'),
  message('menu.new','New drawing',{},'New','Nouveau'),
  message('menu.save','Save drawing',{},'Save','Garder'),
  message('menu.pin','Select without starting',{},'Pin','Fixer'),
  message('menu.run','Start cut',{},'Run','Lancer'),
  message('menu.back','Leave editor',{},'Back','Retour'),
  message('menu.cancel','Keep existing drawing',{},'Cancel','Annuler'),
  message('menu.replace','Choose a saved drawing to replace',{},'Replace a drawing','Remplacer un dessin'),
  message('menu.square','Square template',{},'Square','Carré'),
  message('menu.triangle','Triangle template',{},'Triangle','Triangle'),
  message('menu.slot','Saved drawing',saved,'№ {slot} · Stencil · v{revision}','№ {slot} · Pochoir · v{revision}'),
  message('menu.revision','Selected drawing',saved,'№ {slot} · v{revision}','№ {slot} · v{revision}'),
  message('menu.scale','Grid zoom',{zoom:'count'},'{zoom}×','{zoom}×'),
  message('menu.unit','Grid units',{},'mm','mm'),
  message('menu.issue','Correction needed',{reason:Object.keys(issues) as Issue[]},issuePattern(0),issuePattern(1)),
  message('menu.material','Available sheet',{material:materials},
    byMaterial('Birch','Acrylic','Card'),byMaterial('Bouleau','Acrylique','Carton')),
  message('menu.stencil','Selected stencil',{material:materials},
    byMaterial('Layout stencil · Birch','Layout stencil · Acrylic','Layout stencil · Card'),
    byMaterial('Pochoir · Bouleau','Pochoir · Acrylique','Pochoir · Carton')),
  message('menu.stock','Selected sheet',sheet,
    '{width} × {depth} × {thickness} mm · {mass} g','{width} × {depth} × {thickness} mm · {mass} g'),
  message('menu.tray','Feed tray dimensions',{...dimensions,height:'decimal'},
    'Tray {width} × {depth} × {height} mm','Bac {width} × {depth} × {height} mm'),
  message('menu.inside','Stencil kerf and order',{kerf:'decimal'},'Kerf {kerf} mm · Inside first','Trait {kerf} mm · Intérieur en premier'),
  message('menu.pass','Scraper kerf and order',{kerf:'decimal'},'Kerf {kerf} mm · One pass','Trait {kerf} mm · Un tour'),
  message('menu.finish','Stencil edge finish',{material:materials},
    byMaterial('Toasted rim','Polished rim','Dark flutes'),byMaterial('Bord bruni','Bord poli','Cannelures foncées')),
  message('menu.sheet','Stock ID and owner',unit,'Sheet ID {stock} · {owner}','ID feuille {stock} · {owner}'),
  message('menu.disputed','Disputed stock',{},'Disputed','Contesté'),
  message('menu.duration','Duration and waste',{seconds:'decimal',waste:'count'},
    '{seconds} s · {waste} g waste','{seconds} s · {waste} g de déchets'),
  message('menu.risk','Risk and stock mass at stake',{risk:'count',mass:'count'},
    'Risk {risk} % · loss {mass} g','Risque {risk} % · perte {mass} g'),
  message('menu.loss','Risk and other product loss',{risk:'count',loss:'literal'},
    'Risk {risk} % · loss {loss}','Risque {risk} % · perte {loss}'),
  message('menu.quality','Part quality and practice score',score,
    'Quality {quality} · practice {points}','Qualité {quality} · pratique {points}'),
  message('preview.title','Scraper preview and active cut heading',{},'Dough scraper · laser','Coupe-pâte · laser'),
  message('preview.stencil','Stencil preview and active cut heading',{},'Stencil · laser','Pochoir · laser'),
  message('preview.stock','Sheet dimensions and weight',{...sheet,material:materials},
    byMaterial('Birch · {width} × {depth} × {thickness} mm · {mass} g','Acrylic · {width} × {depth} × {thickness} mm · {mass} g','Card · {width} × {depth} × {thickness} mm · {mass} g'),
    byMaterial('Bouleau · {width} × {depth} × {thickness} mm · {mass} g','Acrylique · {width} × {depth} × {thickness} mm · {mass} g','Carton · {width} × {depth} × {thickness} mm · {mass} g')),
  message('preview.finish','Total time and finish',{seconds:'decimal',material:materials},
    byMaterial('{seconds} s · toasted rim','{seconds} s · polished edge','{seconds} s · dark flutes'),
    byMaterial('{seconds} s · bord bruni','{seconds} s · bord poli','{seconds} s · bord foncé')),
  message('preview.owner','Sheet and owner IDs',unit,'{stock} · {owner}','{stock} · {owner}'),
  message('preview.disputed','Disputed sheet and owner IDs',unit,'{stock} · {owner} · disputed','{stock} · {owner} · contesté'),
  message('preview.bed','Bed size',dimensions,'Bed {width} × {depth} mm','Lit {width} × {depth} mm'),
  message('preview.pass','Scraper cut dimensions and kerf',{...dimensions,kerf:'decimal'},
    '1 pass · {width} × {depth} mm · kerf {kerf} mm','1 tour · {width} × {depth} mm · trait {kerf} mm'),
  message('preview.inside','Stencil cut dimensions and kerf',{...dimensions,kerf:'decimal'},
    'Inside first · {width} × {depth} mm · kerf {kerf} mm','Intérieur en premier · {width} × {depth} mm · trait {kerf} mm'),
  message('preview.waste','Finished part and discarded material',{part:'count',waste:'count'},
    '{part} g · {waste} g waste','{part} g · {waste} g de déchets'),
  message('preview.risk','Failure probability and material loss',{risk:'count',mass:'count'},
    'Risk {risk}% · lose {mass} g','Risque {risk} % · perte de {mass} g'),
  message('preview.quality','Part quality and practice score',score,
    'Quality {quality}/100 · practice {points}/100','Qualité {quality}/100 · pratique {points}/100'),
  message('job.remaining','Seconds remaining on the laser',{seconds:'fixed1'},'{seconds} s','{seconds} s'),
  message('job.power','Power interrupted',{},'Restore power','Rétablir le courant'),
  message('job.extraction','Extraction interrupted',{},'Extraction stopped','Aspiration arrêtée'),
  message('job.head','Damaged cutting head',{},'Repair the head','Réparer la tête'),
  message('job.guard','Open guard',{},'Close the lid','Fermer le capot'),
  message('job.sweep','Blocked cutting path',{},'Obstructed path','Trajectoire bloquée'),
  message('job.inspection','Review interrupted job',{},'Check drawing','Vérifier le dessin'),
  message('job.permission','Workshop access lost',{},'Check access and equipment','Vérifier l’accès et la machine'),
] as const

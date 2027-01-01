import type {Pattern,Row} from '../localized-text-system/messages.ts'

function line<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`classifieds-and-marketplace.${key}` as const,owner:'classifieds-and-marketplace',context:'Classifieds · '+context,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const button=<const K extends string>(key:K,en:string,fr:string)=>line(key,'button',{},en,fr)
const pick=(select:string,branches:Record<string,Pattern>):Pattern=>({select,branches})

const at={day:'day',time:'minute'} as const
// What a price buys: the thing itself, a month of a room or a whole job.
const rates=['once','month','job'] as const
function priced(before:string,after:string,locale:0|1){
  const text=[['{amount}','{amount}/month','{amount} total'],['{amount}','{amount} par mois','{amount} au total']][locale]
  return pick('rate',Object.fromEntries(rates.map((k,i)=>[k,before+text[i]+after])))
}
const categories={book:['book','livre'],bike:['bike','vélo'],furniture:['furniture','meuble'],sublet:['sublet','sous-location'],
  roommate:['roommate','colocation'],pet:['pet','animal'],job:['job','emploi']} as const
// An ad is feminine in French: « une annonce ».
const ads={open:['open','active'],reserved:['reserved','réservée'],sold:['sold','vendue'],expired:['expired','expirée'],
  changed:['changed','modifiée'],unavailable:['unavailable','non disponible'],withdrawn:['withdrawn','retirée'],resolved:['resolved','réglée']} as const
const ended={sold:['sold','Conclue'],cancelled:['cancelled','Annulée'],missed:['missed','Manquée'],unavailable:['unavailable','Non disponible'],
  disputed:['disputed','Contestée']} as const
const kinds=Object.keys(categories) as (keyof typeof categories)[]
const outcomes={countered:['replaced by a new offer','remplacée par une nouvelle offre'],declined:['declined','refusée'],expired:['expired','expirée'],
  accepted:['accepted','acceptée'],unavailable:['no longer available','plus disponible']} as const
const meetings={booked:['Booked','Rencontre prévue'],reaching:['Handing over','Remise en cours'],sold:['Sold','Vendu'],
  cancelled:['Cancelled. Nobody paid.','Rencontre annulée. Personne n’a payé.'],
  missed:['The meeting time ran out. Nobody paid.','L’heure de la rencontre est passée. Personne n’a payé.'],
  unavailable:['The item is no longer for sale. Nobody paid.','L’article n’est plus à vendre. Personne n’a payé.'],
  disputed:['The payment record doesn’t match this sale.','Le paiement enregistré ne correspond pas à cette vente.']} as const
const keys=<K extends string>(table:Record<K,unknown>)=>Object.keys(table) as K[]
const each=(select:string,table:Record<string,readonly [string,string]>,locale:0|1,before='',after='')=>
  pick(select,Object.fromEntries(Object.entries(table).map(([k,v])=>[k,before+v[locale]+after])))
function chat(you:string,member:string,queued:string){
  const head=(who:string)=>who+' · {day}, {time}'
  return pick('from',Object.fromEntries([['you',you],['member',member]].map(([k,who])=>
    [k,pick('sent',{delivered:head(who)+'\n{text}',queued:head(who)+queued+'\n{text}'})])))
}

/** Lines the market and the meeting say by themselves. The English one is how the market, its saves and its tests name them. */
const said=<const K extends string>(key:K,en:string,fr:string)=>line(`said.${key}`,'refusal or automatic reply',{},en,fr)
export const saidMessages=[
  said('agreed','Agreed. See you at the meeting point.','Entendu. On se voit au point de rencontre.'),
  said('too-low','Sorry, that’s too low for me.','Je regrette, c’est trop peu pour moi.'),
  said('too-high','Sorry, that’s more than I can pay.','Je regrette, c’est plus que je ne peux payer.'),
  said('not-coming','I can’t make it. The sale is off.','Je ne peux pas venir. La vente est annulée.'),
  said('thanks','Thank you. I’ll check there.','Merci. Je vais aller voir.'),
  said('can-visit','Yes, we can arrange a viewing.','Oui, une visite est possible.'),
  said('still-open','Yes, the work is still available.','Oui, le travail est encore offert.'),
  said('no-meetings','Meetings are unavailable','Les rencontres ne sont pas possibles'),
  said('no-time','There’s no time that suits both of you before this ad closes.','Aucun moment ne convient aux deux parties avant la fin de cette annonce.'),
  said('no-point','There’s no meeting point for that area yet.','Il n’y a pas encore de point de rencontre dans ce secteur.'),
  said('finding-point','Still looking for a meeting point. Try again in a moment.','Recherche d’un point de rencontre en cours. Réessayez dans un instant.'),
  said('no-lot','There’s no clear parking lot to meet in right now.','Aucun stationnement n’est assez dégagé pour se rencontrer en ce moment.'),
  said('finding-walk','Still working out the walk there. Try again in a moment.','Calcul du trajet à pied en cours. Réessayez dans un instant.'),
  said('seller-stuck','The seller can’t walk there right now.','La personne qui vend ne peut pas s’y rendre à pied en ce moment.'),
  said('buyer-stuck','The buyer can’t walk there right now.','La personne qui achète ne peut pas s’y rendre à pied en ce moment.'),
  said('changed','Listing changed','L’annonce a changé'),
  said('whole-dollars','Offer whole dollars, up to the asking price','Offrez un montant en dollars entiers, sans dépasser le prix demandé'),
  said('over','This meeting is over','Cette rencontre est terminée'),
  said('same-point','The meeting point has not changed','Le point de rencontre n’a pas changé'),
  said('too-early','It is not time to trade yet','Ce n’est pas encore l’heure de la remise'),
  said('own-ad','You can’t bid on your own ad','Vous ne pouvez pas faire une offre sur votre propre annonce'),
  said('closed-offer','That offer has closed','Cette offre n’est plus valide'),
  said('which-chat','Choose a conversation','Choisissez une conversation'),
  said('length','Use 1 to 400 characters','Écrivez de 1 à 400 caractères'),
  said('withdraw-instead','Withdraw this item instead','Retirez plutôt cet article'),
  said('check-copy','Check title, description and price','Vérifiez le titre, la description et le prix'),
  said('listed','Already listed','Déjà annoncé'),
  said('check-filters','Check the filters','Vérifiez les filtres'),
  said('disconnected','Disconnected','Connexion perdue'),
  said('stale-page','Disconnected or stale page','Connexion perdue ou page périmée'),
  said('no-phone','No phone','Aucun téléphone'),
  said('unconfirmed','The sale could not be confirmed','La vente n’a pas pu être confirmée'),
  said('hand-full','That hand is full','Cette main est occupée'),
  said('no-room','There’s no room for it','Il n’y a pas assez de place'),
  said('no-fit','It doesn’t fit there','L’article n’entre pas là'),
  said('again','Try again in a moment','Réessayez dans un instant'),
  said('no-payments','Payments are unavailable','Les paiements ne sont pas possibles'),
  said('saving','Your game hasn’t finished saving. Try again in a moment','La sauvegarde de votre partie n’est pas terminée. Réessayez dans un instant'),
  said('no-purse','No purse to pay with','Aucun portefeuille pour payer'),
  said('no-sale','The sale can’t go ahead','La vente ne peut pas avoir lieu'),
  said('unavailable','Unavailable','Non disponible')
] as const

export const classifiedsMessages=[
  ...saidMessages,
  line('page.title','site name',{},'Classifieds','Petites annonces'),
  line('page.unsaved','save trouble',{},'Session only · save pending','Session seulement · sauvegarde en attente'),
  line('page.places','towns served',{},'Waterloo & Kitchener','Waterloo et Kitchener'),
  line('page.empty','search without results',{},'No matching listings','Aucune annonce ne correspond'),
  line('page.listing','row with a price',{title:'literal',amount:'price',rate:rates},priced('{title} · ','',0),priced('{title} · ','',1)),
  line('page.notice','row without a price',{title:'literal'},'{title} · Notice','{title} · Avis'),
  line('page.up-to','price filter',{amount:'price'},'Up to {amount}','Jusqu’à {amount}'),
  button('page.next','Next page','Page suivante'),
  button('page.previous','Previous page','Page précédente'),
  button('page.search','Search','Rechercher'),
  button('page.post','Post an ad','Publier une annonce'),
  line('page.mine','the player’s own page',{},'My ads & messages','Mes annonces et messages'),
  line('page.unread','button to the player’s own page',{count:'count'},'My ads & messages · {count} unread',
    pick('count',{one:'Mes annonces et messages · {count} non lu',many:'Mes annonces et messages · {count} non lus',other:'Mes annonces et messages · {count} non lus'})),

  line('form.blank','search help',{},'Leave fields blank for all listings.','Laissez les champs vides pour voir toutes les annonces.'),
  line('form.kinds','search help, as the kind field accepts them',{},kinds.map(k=>categories[k][0]).join(', '),kinds.map(k=>categories[k][1]).join(', ')),
  line('form.kind','one kind of ad',{kind:kinds},each('kind',categories,0),each('kind',categories,1)),
  line('form.keywords','field',{},'Keywords','Mots clés'),
  line('form.maximum','field',{},'Maximum','Prix maximum'),
  line('form.city','field',{},'City','Ville'),
  line('form.category','field',{},'Kind','Catégorie'),
  line('form.message','field',{},'Message','Message'),
  line('form.price','field',{},'Price','Prix'),
  line('form.title','field',{},'Title','Titre'),
  line('form.description','field',{},'Description','Description'),
  button('form.apply','Apply','Appliquer'),
  button('form.send','Send','Envoyer'),
  button('form.offer','Send offer','Envoyer l’offre'),
  button('form.save','Save','Enregistrer'),
  button('form.publish','Publish','Publier'),
  line('form.edit','page title',{},'Edit ad','Modifier l’annonce'),
  line('form.asking','price on the ad',{amount:'price'},'Asking {amount}','Prix demandé : {amount}'),
  line('form.whole','offer help',{},'Offer whole dollars, up to the asking price.','Offrez un montant en dollars entiers, sans dépasser le prix demandé.'),
  line('form.seen','text the player can edit before sending',{area:'literal',...at},'Seen near {area} at {day}, {time}','Vu près de {area} le {day} à {time}'),
  line('form.work','text the player can edit before sending',{},'I can help with this job.','Je peux aider pour ce travail.'),
  line('form.room','text the player can edit before sending',{},'Can I view the room?','Est-ce que je peux visiter la chambre?'),

  line('chat.line','one message',{from:['you','member'],sent:['delivered','queued'],...at,text:'literal'},
    chat('You','Member',' · queued'),chat('Vous','Membre',' · en attente')),
  line('chat.offer-open','offer waiting for an answer',{amount:'price',time:'minute'},'Offer: {amount} · open until {time}','Offre : {amount} · valide jusqu’à {time}'),
  line('chat.offer-ended','offer and its outcome',{amount:'price',outcome:keys(outcomes)},
    each('outcome',outcomes,0,'Offer: {amount} · '),each('outcome',outcomes,1,'Offre : {amount} · ')),
  line('chat.accept','button',{amount:'price'},'Accept {amount}','Accepter {amount}'),
  button('chat.counter','Counter','Faire une contre-offre'),
  button('chat.decline','Decline','Refuser'),
  button('chat.offer-button','Make an offer','Faire une offre'),
  button('chat.meeting','Meeting','Rencontre'),
  button('chat.reply','Reply','Répondre'),

  button('meeting.map','Show on map','Voir sur la carte'),
  button('meeting.move','Use the new spot','Choisir le nouveau point'),
  button('meeting.cancel','Cancel meeting','Annuler la rencontre'),
  line('meeting.price','what changes hands',{side:['buying','selling'],amount:'price'},
    pick('side',{buying:'You pay {amount}',selling:'They pay you {amount}'}),pick('side',{buying:'Vous payez {amount}',selling:'Vous recevez {amount}'})),
  line('meeting.price-condition','what changes hands, with the item’s condition',{side:['buying','selling'],amount:'price',condition:'literal'},
    pick('side',{buying:'You pay {amount} · {condition}',selling:'They pay you {amount} · {condition}'}),
    pick('side',{buying:'Vous payez {amount} · {condition}',selling:'Vous recevez {amount} · {condition}'})),
  line('meeting.when','time slot',{...at,end:'minute'},'{day}, {time} to {end}','{day}, de {time} à {end}'),
  line('meeting.moved','new place',{place:'literal'},'That spot is blocked. New spot: {place}','Ce point est bloqué. Nouveau point : {place}'),
  line('meeting.paid','receipt',at,'Paid in cash {day}, {time}','Payé en argent comptant le {day} à {time}'),
  line('meeting.state','how the meeting stands',{state:keys(meetings)},each('state',meetings,0),each('state',meetings,1)),

  button('ad.conversation','Conversation','Conversation'),
  button('ad.edit','Edit','Modifier'),
  button('ad.withdraw','Withdraw','Retirer'),
  button('ad.resolve','Resolve','Marquer comme réglée'),
  button('ad.enquire','Enquire','Se renseigner'),
  button('ad.sighting','Report sighting','Signaler une observation'),
  button('ad.help','Offer to help','Proposer de l’aide'),
  button('ad.viewing','Request viewing','Demander une visite'),
  line('ad.price','price and place',{amount:'price',rate:rates,area:'literal',city:'literal'},priced('',' · {area}, {city}',0),priced('',' · {area}, {city}',1)),
  line('ad.notice','place of a notice without a price',{area:'literal',city:'literal'},'Notice · {area}, {city}','Avis · {area}, {city}'),
  line('ad.from','first day',at,'From {day}, {time}','À partir du {day} à {time}'),
  line('ad.between','first and last day',{...at,until:'day',end:'minute'},'From {day}, {time} until {until}, {end}','Du {day} à {time} au {until} à {end}'),
  line('ad.observed','missing pet',at,'Last seen {day}, {time}','Vu pour la dernière fois le {day} à {time}'),
  line('ad.closes','last day of the ad',at,'Closes {day}, {time}','Se termine le {day} à {time}'),
  line('ad.state','how the ad stands',{state:keys(ads)},each('state',ads,0),each('state',ads,1)),

  line('mine.empty','no ads or messages',{},'No activity yet','Aucune activité pour l’instant'),
  line('mine.meeting','meeting to come',{...at,title:'literal'},'Meet {day}, {time} · {title}','Rencontre le {day} à {time} · {title}'),
  line('mine.ended','meeting that ended',{state:keys(ended),title:'literal'},each('state',ended,0,'',' · {title}'),each('state',ended,1,'',' · {title}')),
  line('mine.unread','conversation',{title:'literal'},'Unread · {title}','Non lu · {title}'),
  line('mine.ad','the player’s ad',{title:'literal',state:keys(ads)},each('state',ads,0,'{title} · '),each('state',ads,1,'{title} · ')),
  line('mine.choose','new ad',{},'Choose an item or notice','Choisissez un article ou un avis'),
  line('mine.nothing','new ad',{},'No eligible items or notices','Aucun article ni avis à publier'),

  line('trade.topic','button in a conversation',{title:'literal',amount:'price'},'Trade: {title}, {amount}','Vente : {title}, {amount}'),
  line('trade.take','button',{amount:'price'},'Pay {amount}, take it in hand','Payer {amount} et garder l’article en main'),
  line('trade.pack','button',{amount:'price'},'Pay {amount}, put it in my backpack','Payer {amount} et le mettre dans mon sac à dos'),
  line('trade.give','button',{amount:'price'},'Hand it over for {amount}','Remettre l’article pour {amount}'),
  button('trade.stop','Stop','Arrêter'),
  button('trade.leave','Leave','Partir'),
  line('trade.price','what changes hands',{side:['buying','selling'],amount:'price'},
    pick('side',{buying:'You pay {amount}',selling:'They pay {amount}'}),pick('side',{buying:'Vous payez {amount}',selling:'Vous recevez {amount}'})),
  line('trade.left','place and time left',{place:'literal',count:'count'},'{place} · {count} min left','{place} · encore {count} min'),
  line('trade.busy','hands meeting',{},'Handing it over…','Remise en cours…'),
  line('trade.paid','receipt',{amount:'price',title:'literal'},'Paid {amount}. {title} is yours.','Vous avez payé {amount}. {title} est à vous.'),
  line('trade.sold','receipt',{amount:'price'},'Sold for {amount}.','Vendu pour {amount}.'),
  line('trade.moved','new place',{},'New meeting point agreed','Nouveau point de rencontre convenu'),
  line('trade.short','not enough cash',{who:['you','they'],amount:'price'},
    pick('who',{you:'You’re {amount} short',they:'They’re {amount} short'}),pick('who',{you:'Il vous manque {amount}',they:'Il lui manque {amount}'})),
  line('trade.early','refusal',{time:'minute'},'We can trade from {time}.','La remise est possible à partir de {time}.'),
  line('trade.over','refusal',{},'The meeting is over','La rencontre est terminée'),
  line('trade.absent','refusal',{},'They aren’t at the meeting point yet','La personne n’est pas encore au point de rencontre'),
  line('trade.far','refusal',{},'Stand closer to the meeting point','Rapprochez-vous du point de rencontre'),
  line('trade.not-now','refusal',{},'You can’t trade right now','Impossible de conclure la vente pour l’instant'),
  line('trade.apart','refusal',{},'Step closer','Approchez-vous'),
  line('trade.behind','refusal',{},'Something is in the way','Quelque chose bloque le passage'),
  line('trade.without','refusal',{who:['you','they']},pick('who',{you:'You don’t have it with you',they:'They don’t have it with them'}),
    pick('who',{you:'Vous ne l’avez pas avec vous',they:'La personne ne l’a pas avec elle'})),
  line('trade.stopped','handover left early',{},'Handover stopped. Nothing changed hands.','Remise interrompue. Rien n’a changé de mains.'),
  line('trade.reach','hands too far apart',{},'Step closer for the handover','Approchez-vous pour la remise'),

  line('news.arrived','notice',{name:'literal'},'{name} is at the meeting point.','{name} est au point de rencontre.'),
  line('news.booked','notice',{time:'minute',place:'literal'},'Meeting booked for {time}, {place}','Rencontre prévue à {time}, {place}'),
  line('news.missed','notice',{},'The meeting time ran out. Nothing changed hands.','L’heure de la rencontre est passée. Rien n’a changé de mains.'),
  line('news.off','notice',{},'That classifieds sale is off.','Cette vente des petites annonces est annulée.'),
  line('news.moved','notice',{},'Your meeting point is blocked. Classifieds has a new spot.','Votre point de rencontre est bloqué. Les petites annonces en proposent un autre.'),
  line('news.message','notice',{},'New classifieds message','Nouveau message des petites annonces')
] as const satisfies readonly Row[]

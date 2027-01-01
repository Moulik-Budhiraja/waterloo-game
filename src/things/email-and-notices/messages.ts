import type {Pattern,Row} from '../localized-text-system/messages.ts'

function message<const K extends string,const P extends Row['params']>(key:K,params:P,en:Pattern,fr:Pattern){
  return {id:`email-and-notices.${key}` as const,owner:'email-and-notices',context:'Email · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const plural=(one:string,many:string):Pattern=>({select:'count',branches:{one,many,other:many}})
const number=(one:string,other:string):Pattern=>({select:'count',branches:{one,other}})
const time={date:'instant',time:'phone'} as const
const sitting={room:'literal',date:'instant',start:'phone',end:'phone'} as const

export const emailMessages=[
  message('home.email',{count:'count'},'Email · {count} unread',plural('Courriel · {count} non lu','Courriel · {count} non lus')),
  message('list.inbox',{},'Inbox','Boîte de réception'),
  message('list.unread',{count:'count'},'{count} unread',plural('{count} non lu','{count} non lus')),
  message('list.empty',{},'No email yet.','Aucun courriel pour l’instant.'),
  message('list.none-downloaded',{},'No mail downloaded yet.','Aucun courriel téléchargé pour l’instant.'),
  message('list.offline',time,'Not connected. Last updated {date}, {time}.','Hors connexion. Dernière mise à jour : {date}, {time}.'),
  message('list.unsaved',{},'Changes to your email aren’t saved yet.','Les changements à vos courriels ne sont pas encore enregistrés.'),
  message('list.protected',{},'Your saved email can’t be opened by this version of the game, so new changes won’t be kept.',
    'Cette version du jeu ne peut pas ouvrir vos courriels enregistrés. Les nouveaux changements ne seront pas conservés.'),
  message('list.row',{state:['unread','read'],sender:'literal',subject:'literal',date:'literal',time:'phone'},
    {select:'state',branches:{unread:'Unread · {sender}\n{subject}\n{date} {time}',read:'{sender}\n{subject}\n{date} {time}'}},
    {select:'state',branches:{unread:'Non lu · {sender}\n{subject}\n{date} {time}',read:'{sender}\n{subject}\n{date} {time}'}}),
  message('list.show-new',{count:'count'},'Show new · {count}','Afficher les nouveaux · {count}'),
  message('notice.one',{sender:'literal'},'New email from {sender}','Nouveau courriel : {sender}'),
  message('notice.several',{count:'count'},number('{count} new email','{count} new emails'),plural('{count} nouveau courriel','{count} nouveaux courriels')),

  message('letter.header',{sender:'literal',...time},'From {sender}\n{date}, {time}','De {sender}\n{date}, {time}'),
  message('letter.update',{},'Read the update','Lire la mise à jour'),
  message('letter.timetable',{},'Open Timetable','Ouvrir l’horaire'),
  message('letter.shifts',{},'Open Shifts','Ouvrir les quarts de travail'),

  message('sender.course',{},'Paths and numbers','Chemins et nombres'),
  message('subject.assigned',{room:'literal'},'Your class is in {room}','Votre cours a lieu dans {room}'),
  message('subject.moved',{room:'literal'},'Room change: go to {room}','Changement de salle : allez dans {room}'),
  message('course.enrolled',{},'You’re enrolled in Paths and numbers.','Votre inscription au cours Chemins et nombres est confirmée.'),
  message('course.first',sitting,'Your first class is {date}, {start} to {end}, in {room}.',
    'Votre premier cours a lieu le {date}, de {start} à {end}, dans {room}.'),
  message('course.moved',{previous:'literal',room:'literal'},'Paths and numbers has moved from {previous} to {room}.',
    'Le cours Chemins et nombres passe de {previous} à {room}.'),
  message('course.daily',{date:'instant',start:'phone',end:'phone'},'Class still runs {start} to {end} every day, starting {date}.',
    'Le cours a toujours lieu tous les jours de {start} à {end}, à partir du {date}.'),
  message('course.check-in',{},'Sit down in the room to check in.','Asseyez-vous dans la salle pour signaler votre présence.'),

  message('subject.interview',{employer:'literal'},'Interview at {employer}','Entrevue chez {employer}'),
  message('interview.invite',{employer:'literal',role:['kitchen']},
    {select:'role',branches:{kitchen:'Thanks for applying to {employer}. We’d like to interview you for a job in the kitchen.'}},
    {select:'role',branches:{kitchen:'Merci d’avoir postulé chez {employer}. Nous aimerions vous rencontrer pour un poste en cuisine.'}}),
  message('interview.open',{},'The interview is open now, so there’s no time to book. Start it in Shifts.',
    'L’entrevue est déjà ouverte, sans rendez-vous. Commencez-la dans Quarts de travail.'),
  message('interview.application',{application:'literal'},'Application {application}','Candidature {application}'),
  message('letter.site',{site:'literal'},'Workplace: {site}','Lieu de travail : {site}'),

  message('subject.hire',{employer:'literal'},'You’re hired at {employer}','Vous avez le poste chez {employer}'),
  message('hire.welcome',{employer:'literal',role:['kitchen']},
    {select:'role',branches:{kitchen:'The kitchen job at {employer} is yours.'}},
    {select:'role',branches:{kitchen:'Le poste en cuisine chez {employer} est à vous.'}}),
  message('hire.training',{count:'count',amount:'price'},
    number('Training comes first: {count} one-hour lesson, paid {amount} an hour.','Training comes first: {count} one-hour lessons, paid {amount} an hour.'),
    plural('La formation d’abord : {count} leçon d’une heure, payée {amount} l’heure.','La formation d’abord : {count} leçons d’une heure, payées {amount} l’heure.')),
  message('hire.next',{},'Start your first lesson in Shifts.','Commencez votre première leçon dans Quarts de travail.'),

  message('subject.cover',{date:'instant',start:'phone',end:'phone'},'Can you work {date}, {start} to {end}?',
    'Pouvez-vous travailler le {date}, de {start} à {end} ?'),
  message('cover.ask',{employer:'literal',role:['till'],amount:'price',rate:['regular','lead']},
    {select:'role',branches:{till:{select:'rate',branches:{
      regular:'{employer} needs someone to cover the till. The shift pays {amount} an hour.',
      lead:'{employer} needs someone to cover the till. The shift pays {amount} an hour, your shift lead rate.'}}}},
    {select:'role',branches:{till:{select:'rate',branches:{
      regular:'{employer} cherche quelqu’un pour tenir la caisse. Le quart est payé {amount} l’heure.',
      lead:'{employer} cherche quelqu’un pour tenir la caisse. Le quart est payé {amount} l’heure, votre taux de chef d’équipe.'}}}}),
  message('cover.answer',{time:'phone'},'Accept or decline in Shifts before {time}. After that, the offer closes.',
    'Acceptez ou refusez dans Quarts de travail avant {time}. L’offre prend fin ensuite.'),

  message('status.updated',{},'There’s a newer message about this.','Un message plus récent porte sur ce sujet.'),
  message('status.offline',{},'Connect to see if this has changed.','Connectez-vous pour voir si la situation a changé.'),
  message('status.unconfirmed',{},'The sender can’t confirm this right now.','L’expéditeur ne peut pas confirmer ce message pour le moment.'),
  message('status.interview',{state:['open','done']},
    {select:'state',branches:{open:'This interview is still open.',done:'This interview is over.'}},
    {select:'state',branches:{open:'Cette entrevue est toujours ouverte.',done:'Cette entrevue est terminée.'}}),
  message('status.hire',{state:['open','done']},
    {select:'state',branches:{open:'Your training is under way.',done:'Your training is over.'}},
    {select:'state',branches:{open:'Votre formation est en cours.',done:'Votre formation est terminée.'}}),
  message('status.cover',{state:['open','expired'],time:'phone'},
    {select:'state',branches:{open:'This offer is open until {time}.',expired:'This offer closed at {time}.'}},
    {select:'state',branches:{open:'Cette offre est ouverte jusqu’à {time}.',expired:'Cette offre a pris fin à {time}.'}}),
  message('status.answer',{state:['accepted','declined']},
    {select:'state',branches:{accepted:'You accepted this shift.',declined:'You declined this shift.'}},
    {select:'state',branches:{accepted:'Vous avez accepté ce quart.',declined:'Vous avez refusé ce quart.'}})
] as const

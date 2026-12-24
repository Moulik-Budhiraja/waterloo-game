import type {Row} from '../localized-text-system/messages.ts'

// What a feeling makes people say. The French avoids gendered forms, because
// one line serves every speaker. design/specs/moods-and-emotions.md
const line=<const K extends string>(key:K,context:string,en:string,fr:string)=>({
  id:`moods-and-emotions.${key}` as const,owner:'moods-and-emotions',context,channel:'speech',params:{},
  'en-CA':en,'fr-CA':fr,status:'translated'}) as const satisfies Row
const greeting=<const K extends string>(feeling:K,en:string,fr:string)=>line(`greeting.${feeling}`,'Greeting while '+feeling,en,fr)
const answer=<const K extends string>(feeling:K,en:string,fr:string)=>line(`answer.${feeling}`,'Said after what they are doing, while '+feeling,en,fr)
const cause=<const K extends string>(name:K,en:string,fr:string)=>line(`cause.${name}`,'Said after what they are doing, about '+name,en,fr)

export const moodMessages=[
  greeting('happy','Hey! You caught me on a good day.','Salut ! Tu tombes sur une bonne journée.'),
  greeting('sad',"Oh. Hey. Sorry, I'm not great company today.",'Oh. Salut. Excuse-moi, je ne suis pas de très bonne compagnie aujourd’hui.'),
  greeting('angry',"What? Sorry. It's not you. It's been a day.",'Quoi ? Excuse-moi. Ce n’est pas toi. C’est ma journée.'),
  greeting('scared','Hi. Did you hear that? Never mind. Hi.','Salut. As-tu entendu ça ? Laisse faire. Salut.'),
  greeting('stressed',"Hey. I've got about a minute. What's up?",'Salut. J’ai à peu près une minute. Qu’est-ce qu’il y a ?'),
  greeting('bored','Oh good, a person. Hi.','Ah, enfin quelqu’un. Salut.'),
  greeting('embarrassed',"Hi. Please tell me you didn't see that.",'Salut. Dis-moi que tu n’as rien vu.'),
  greeting('excited','Hey! Okay, you have to hear about my day!','Salut ! OK, il faut que je te raconte ma journée !'),
  answer('happy',"Honestly, it's going well. I'm not asking questions.",'Honnêtement, ça va bien. Je ne me pose pas de questions.'),
  answer('sad',"I'm just getting through today.",'J’essaie juste de passer à travers la journée.'),
  answer('angry','And trying not to yell at anybody.','Et je me retiens de crier après le monde.'),
  answer('scared','And keeping an eye on the street, honestly.','Et je garde un œil sur la rue, pour être honnête.'),
  answer('stressed',"And I'm about three things behind.",'Et j’ai à peu près trois affaires en retard.'),
  answer('bored',"That's the whole day. This is the exciting part.",'C’est ça, ma journée. Et là, c’est le bout palpitant.'),
  answer('embarrassed','And hoping everyone forgets the last half hour.','Et j’espère que tout le monde va oublier la dernière demi-heure.'),
  answer('excited',"But I can't sit still. Something good's coming.",'Mais je ne tiens pas en place. Quelque chose de bon s’en vient.'),
  cause('exam-period',"I've got finals. I've read the same page four times.",'Je suis en pleins examens finaux. J’ai lu la même page quatre fois.'),
  cause('last-exam',"I wrote my last final today. I'm free!",'J’ai fait mon dernier examen aujourd’hui. Enfin la liberté !'),
  cause('first-warm-days',"First warm day! Nobody's getting me back inside.",'Première journée chaude ! Personne ne va me faire rentrer.'),
  cause('breakup',"We broke up. I don't really want to talk about it.",'On a rompu. Je n’ai pas vraiment envie d’en parler.'),
  cause('mugged',"Somebody robbed me. I'm still shaking.",'Je me suis fait voler. J’en tremble encore.'),
  // Not a line of its own: today's sentence, then one from this list.
  {id:'moods-and-emotions.answer.both',owner:'moods-and-emotions',context:'What they are doing, then how they feel',channel:'speech',
    params:{line:'literal',mood:'literal'},'en-CA':'{line} {mood}','fr-CA':'{line} {mood}',status:'translated'}
] as const satisfies readonly Row[]

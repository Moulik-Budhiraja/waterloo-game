// Each # stands for a single already authorised detail. Never interpolate the
// owner's record, a contact card, or the text of a previous message.
type Four=[string,string,string,string]
const lines={
  invite:[
    ['Up for #?', 'Join me for #?', 'Free for #?', 'How about #?'],
    ['Want to come along for #?', 'I’m planning #. Interested?', 'Would # work for you?', 'Feel like joining me for #?'],
    ['I’d love some company for #!', 'Come along for # if you can!', 'It’d be great to see you for #!', 'Any chance you’re up for # together?']],
  attendance:[
    ['At #. Coming?', 'Still heading to #?', 'Here at #. Where are you?', 'Waiting at #. Any news?'],
    ['I’m at #. Are you still coming?', 'I’ve made it to #. Where are you?', 'I’m waiting at #. How far off are you?', 'Are we still on for #? I’m here.'],
    ['Hey, I’m here at #! Are you on your way?', 'Just checking in from #. Still coming along?', 'Made it to #! Where should I look for you?', 'I’m over at #. Everything okay getting here?']],
  shift:[
    ['Cover needed for #. Available?', 'Can you cover #?', 'Open shift, #. Interested?', 'Need relief for #. Free?'],
    ['Could you cover #?', 'We need someone for #. Can you help?', 'Are you available to take #?', 'There’s a vacancy for #. Can you fill it?'],
    ['Could you give us a hand covering #?', 'We’d appreciate some help with #. Available?', 'We’re short a person for #. Could you step in?', 'Any chance you could help the team with #?']],
  chore:[
    ['Please wash #.', 'Can you clean #?', 'Wash # when free?', 'Please take care of #.'],
    ['Could you wash # when you’re free?', 'Can you get # washed up?', 'Please clean # when you get a chance.', 'Would you mind washing #?'],
    ['Hey, could you give # a wash when you can?', 'I’d appreciate a hand getting # washed!', 'Could you help out by washing #, please?', 'Any chance you could get # cleaned up?']],
  change:[
    ['Moved to #.', 'New location: #.', 'Now at #.', 'Use # instead.'],
    ['We’ve moved to #.', 'Please head to # instead.', 'The new spot is #.', 'We’re meeting at # now.'],
    ['Heads up, we’ve moved to #!', 'Quick change of plans, it’s # now!', 'See you at the new spot, #!', 'Just heard the location changed to #!']],
  cancel:[
    ['# cancelled.', '# is off.', 'No #.', 'Cancel #.'],
    ['# has been cancelled.', 'We’re calling off #.', 'There won’t be # after all.', 'We’re skipping # this time.'],
    ['Sorry for the change, # is off!', 'Heads up, # isn’t happening now.', 'Bad news, we’ve had to cancel #.', 'Just a heads up to take # off your calendar.']],
  reminder:[
    ['Reminder: #.', 'Note: #.', 'Update: #.', 'Remember #.'],
    ['Just a reminder about #.', 'Please keep this in mind: #.', 'One thing to remember: #.', 'A quick update: #.'],
    ['Heads up for everyone: #!', 'A friendly reminder about #!', 'Just making sure you saw this: #.', 'Before I forget, a quick note about #!']],
  handoff:[
    ['Missed #. Try when?', 'New time for #?', 'When can we retry #?', 'Reschedule #?'],
    ['We missed #. When can we try again?', 'What time works now for #?', 'Can we find another time for #?', 'Could we move # to another time?'],
    ['Hey, can we pick another time for #?', 'Sorry we missed #! When works for you?', 'Let’s try # again. What time suits you?', 'Could we give # another go later?']],
  offer:[
    ['Need help with #?', 'I can help with #.', 'I’m free for #.', 'Want a hand with #?'],
    ['Could you use some help with #?', 'I can take care of # if you want.', 'Do you want me to handle #?', 'I’ve got time to help with #.'],
    ['I’d be happy to help with #!', 'Let me know if you fancy a hand with #!', 'Count me in if you need help with #!', 'I’d love to pitch in on #!']],
  clarify:[
    ['Which #?', 'What #?', 'Which # exactly?', 'Which # was it?'],
    ['Which # do you mean?', 'Can you tell me which #?', 'I’m not sure which # you mean.', 'What # are you talking about?'],
    ['Sorry, which # did you have in mind?', 'Could you help me figure out which #?', 'I’m a bit lost here, which # is it?', 'Just so I get this right, which #?']],
  yes:[
    ['Yes to #.', 'In for #.', '# works.', 'Can do #.'],
    ['I’m available for #.', 'Yes, I can do #.', 'That works for me, #.', 'I’m up for #.'],
    ['Absolutely, I’m up for #!', 'I’d love to do #!', 'Sounds good, count me in for #!', 'Yes, I’d be happy to do #!']],
  no:[
    ['Can’t do #.', 'No to #.', '# won’t work.', 'Skipping #.'],
    ['I can’t manage #.', 'I’ll have to pass on #.', 'I won’t be able to do #.', 'I can’t make time for #.'],
    ['Sorry, I’m going to have to miss #!', 'Thanks for asking, but I can’t do #.', 'I wish I could fit # in. Sorry!', 'Afraid I’ll have to sit out # this time.']],
  counter:[
    ['Instead, #?', 'Switch to #?', 'Try #?', 'Move it to #?'],
    ['Would # work instead?', 'Could we try # instead?', 'Can we change it to #?', 'What if we went with #?'],
    ['Any chance we could switch to #?', 'I’d still love to go. How about #?', 'Could we make # work together?', 'I could do # if that suits you!']],
  delay:[
    ['Late. #.', 'Delayed. #.', 'Running late. #.', 'Held up. #.'],
    ['I’m running behind. #.', 'I’ll be late. #.', 'I’ve been held up. #.', 'I’m delayed. #.'],
    ['Sorry to keep you waiting! #.', 'I’m a bit behind, sorry! #.', 'Sorry about the delay on my end. #.', 'I won’t be there on time, sorry. #.']],
  withdraw:[
    ['Out of #.', 'Dropping #.', 'Count me out of #.', 'Leaving #.'],
    ['I need to back out of #.', 'I have to cancel my spot for #.', 'I can’t do # after all.', 'I won’t be joining # now.'],
    ['Really sorry, I’m backing out of #.', 'I hate to cancel on you, but I’m out of #.', 'Apologies, I need to give up my spot for #.', 'Sorry to change plans, I can’t make # now.']],
  arrive:[
    ['At #.', 'Here at #.', 'Reached #.', 'Made it to #.'],
    ['I’m at #.', 'I’ve arrived at #.', 'I’m here at #.', 'I made it to #.'],
    ['Just got to #!', 'Here I am at #!', 'I’ve made it to #!', 'Hey, I’m over at # now!']],
  thanks:[
    ['Thanks for #.', 'Appreciate #.', 'Cheers for #.', 'Grateful for #.'],
    ['Thank you for #.', 'I appreciate #.', 'Thanks again for #.', 'Just wanted to say thanks for #.'],
    ['Thanks so much for #!', 'I really appreciate #!', 'A huge thank you for #!', 'I can’t thank you enough for #!']],
  apology:[
    ['Sorry about #.', 'Apologies for #.', 'My mistake with #.', 'Sorry for #.'],
    ['I’m sorry about #.', 'I apologise for #.', 'I owe you an apology for #.', 'I’m sorry for my part in #.'],
    ['I’m really sorry about #!', 'I feel awful about #. Sorry!', 'Please accept my apologies for #.', 'I’m so sorry for the trouble with #.']],
  attention:[
    ['We need more #.', 'I need more #.', 'Not enough # lately.', 'Can we fix this? I want more #.'],
    ['Could we make more room for #?', 'I’ve been missing #. Can we talk?', 'We agreed on more # than this.', 'I’d like more #. Can you manage that?'],
    ['Hey, I miss you. Could we have more # soon?', 'I’d love some more #. Can we work on it?', 'It’d mean a lot to me to have more #.', 'Can we find a way to get more # this week?']],
  parting:[
    ['I’m ending #.', 'I’m done with #.', 'I’m leaving #.', 'I can’t do # any more.'],
    ['I’ve decided to end #.', 'I don’t want to go on with #.', 'I need to end #.', 'I’ve thought about it, and I’m ending #.'],
    ['I’m really sorry, but I need to end #.', 'This is hard to write. I’m ending #.', 'You deserve to hear it from me. I’m ending #.', 'I’ll always be glad of it, but I’m ending #.']]
} satisfies Record<string,[Four,Four,Four]>
export type Purpose=keyof typeof lines
export const purposes=Object.keys(lines) as Purpose[]
export type Phrase={purpose:Purpose,detail:string}
export type Style={speaker:string,interest:number,stress?:boolean}
export type Cursors=Record<string,number>
export function compose(cursors:Cursors,style:Style,phrase:Phrase){
  const {speaker,interest,stress}=style,{purpose,detail}=phrase
  if(!(interest>=0&&interest<1)||!detail.trim()||!Object.hasOwn(lines,purpose))throw Error('Incomplete text')
  const voice=stress||interest<1/3?0:interest<2/3?1:2
  const key=JSON.stringify([speaker,voice,purpose]),variant=cursors[key]??0
  return {key,variant,body:lines[purpose][voice][variant].replace('#',()=>detail)}
}
export function admitWords(cursors:Cursors,words:Pick<ReturnType<typeof compose>,'key'|'variant'>){
  if((cursors[words.key]??0)!==words.variant)return false
  cursors[words.key]=(words.variant+1)%4
  return true
}

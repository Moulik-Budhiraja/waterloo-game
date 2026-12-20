import type {Profile} from './formats.ts'

export type Channel='interface'|'speech'|'sound'|'display'|'help'
export type Parameter=Profile|'literal'|readonly string[]
export type Pattern=string|{select:string,branches:Readonly<Record<string,Pattern>>}
export type Row={id:string,owner:string,context:string,channel:Channel,params:Readonly<Record<string,Parameter>>,
  'en-CA':Pattern,'fr-CA':Pattern|null,status:'translated'|'untranslated'}

function message<const I extends string,const P extends Row['params']>(id:I,context:string,params:P,
  en:Pattern,fr:Pattern,channel:Channel='interface'){
  return {id,owner:id.split('.')[0],context,params,channel,'en-CA':en,'fr-CA':fr,status:'translated' as const}
}

export const messages=[
  message('localized-text-system.failure.text','A control cannot be named',{},'Text unavailable','Texte indisponible'),
  message('localized-text-system.failure.speech','An unavailable spoken line',{},'Speech unavailable','Paroles indisponibles','speech'),
  message('localized-text-system.failure.sound','An unavailable sound cue',{},'[Sound unavailable]','[Son indisponible]','sound'),
  message('localized-text-system.document.title','Browser tab',{},'Waterloo · Campus Walk','Waterloo · Promenade sur le campus'),
  message('ui-framework.menu.close','Dismiss the current dialog',{},'Close','Fermer'),
  message('ui-framework.menu.failed','A choice failed to complete',{},'Action failed','Échec de l’action'),
  message('wallet-and-id-cards.account.title','Wallet menu heading',{},'Wallet','Portefeuille'),
  message('wallet-and-id-cards.account.balance','Available balance heading',{},'Balance','Solde'),
  message('wallet-and-id-cards.transfer.pay','Payment button verb',{},'Pay','Payer'),
  message('wallet-and-id-cards.transfer.amount','Payment amount label',{},'Amount','Montant'),
  message('wallet-and-id-cards.transfer.unavailable','Disabled payment reason',{},'Unavailable','Indisponible'),
  message('wallet-and-id-cards.account.total','Wallet heading with compact CAD balance',{amount:'price'},'Wallet · {amount}','Portefeuille · {amount}'),
  message('messaging-backend.inbox.unread','Unread message count',{count:'count'},
    {select:'count',branches:{one:'{count} new message',other:'{count} new messages'}},
    {select:'count',branches:{one:'{count} nouveau message',many:'{count} nouveaux messages',other:'{count} nouveaux messages'}}),
  message('messaging-backend.message.body','Verbatim user content',{body:'literal'},'{body}','{body}'),
  message('localized-text-system.value.quantity','Measured quantity in units',{value:'decimal'},
    {select:'value',branches:{one:'{value} unit',other:'{value} units'}},
    {select:'value',branches:{one:'{value} unité',many:'{value} unités',other:'{value} unités'}}),
  message('localized-text-system.value.position','Position in an ordered list',{value:'ordinal'},
    {select:'value',branches:{one:'{value}st',two:'{value}nd',few:'{value}rd',other:'{value}th'}},
    {select:'value',branches:{one:'{value}er',other:'{value}e'}}),
  message('localized-text-system.value.decimal','Decimal readout',{value:'decimal'},'{value}','{value}'),
  message('localized-text-system.value.percent','Ratio displayed as a percentage',{value:'percent'},'{value}','{value}'),
  message('localized-text-system.value.money','Exact CAD amount in cents',{value:'cents'},'{value}','{value}'),
  message('localized-text-system.value.instant','Game instant shown as Toronto day',{value:'instant'},'{value}','{value}'),
  message('localized-text-system.value.date','Local calendar day',{value:'civil'},'{value}','{value}'),
  message('localized-text-system.value.time','Weather time of day',{value:'minute'},'{value}','{value}'),
  message('localized-text-system.value.clock','Phone time of day',{value:'phone'},'{value}','{value}')
] as const satisfies readonly Row[]

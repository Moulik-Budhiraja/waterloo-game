type Board={paper:string,colour:string,accent?:string,items:string[][],type?:'tea'|'burger'|'pot'|'curry'|'wrap'|'fried'|'bbq'|'pie'|'sushi'|'cake'|'noodles'|'bun'|'sandwich'}
const cream='#fff4dd',coal='#241f1e',chilli='#c82f27'
const sides=['Sides','Fries','Onion rings','Poutine','Garden salad','Soft drinks']
const wok=['Noodles','Chicken lo mein','Beef chow mein','Rice noodles','Wonton noodles','Fried noodles']
const rice=['Rice','BBQ pork','Chicken','Beef brisket','Egg fried rice','Vegetables']
const tea=['Milk tea','Black tea','Jasmine','Oolong','Brown sugar','Taro']
const green=['Fruit tea','Mango','Peach','Strawberry','Lemon','Passion fruit']
const burgers=['Burgers','Classic','Cheeseburger','Double','Onion','Bacon']
const wraps=['Wraps','Chicken','Beef','Lamb','Mixed','Falafel']
const curries=['Curries','Butter chicken','Chicken tikka','Lamb curry','Chana masala','Dal']
const naan=['Breads','Naan','Garlic naan','Butter naan','Roti','Paratha']
const ingredients=['Ingredients','Sliced beef','Tofu','Shrimp','Enoki','Bok choy']
const biryani=['Rice','Chicken biryani','Vegetable biryani','Lamb biryani','Basmati rice','Jeera rice']
const chicken=['Fried chicken','Chicken tenders','Chicken wings','Boneless chicken','Chicken burger','Fries']
export const dishBoards:Record<string,Board>={
  'Tim Hortons':{type:'sandwich',paper:'#fffdf2',colour:coal,accent:'#a51a26',items:[
    ['Breakfast','Bagel','Biscuit','Farmer’s wrap','English muffin','Hash brown'],
    ['Cold drinks','Iced coffee','Iced Capp','Lemonade','Cold brew','Iced latte'],
    ['Coffee & Tea','Original blend','Dark roast','Latte','Cappuccino','Steeped tea']]},
  '大統華 T&T Supermarket':{type:'sushi',paper:'#fefcf0',colour:'#173d2e',accent:'#008353',items:[
    ['Kitchen','Roast duck','BBQ pork','Noodle soup','Dim sum','Fried rice'],
    ['Sushi','California roll','Salmon roll','Nigiri','Maki','Party trays'],
    ['Bakery','Egg tart','Pineapple bun','Red bean bun','Milk bread','Swiss roll']]},
  'AGHA TURKISH CUISINE':{type:'bbq',paper:'#322018',colour:cream,accent:'#af6d31',items:[
    ['Turkish grill','Adana kebab','Lamb shish','Chicken shish','Mixed grill','Kofte'],
    ['Breakfast','Menemen','Simit','Borek','Fresh bread','Turkish tea']]},
  'SUBWAY':{type:'sandwich',paper:'#fff4d8',colour:'#123523',accent:'#148251',items:[
    ['Classics','Cold cut','Veggie Delite','Steak & cheese','Tuna','Turkey'],
    ['Fresh toppings','Lettuce','Tomato','Cucumber','Pickles','Spinach'],sides]},
  'POPEYES':{type:'fried',paper:'#ffefe1',colour:'#3e2317',accent:'#dd6225',items:[
    ['Chicken','Signature chicken','Tenders','Wings','Nuggets','Spicy chicken'],
    ['Sandwiches','Classic','Spicy','Deluxe','Combo','Cajun fries'],
    ['Sides','Biscuits','Mac and cheese','Cajun fries','Mashed potatoes','Coleslaw']]},
  '一芳':{type:'tea',paper:'#efe4c9',colour:coal,accent:'#94372a',items:[green,tea,
    ['Classics','Yi Fang fruit tea','Pineapple green tea','Winter melon','Lemon green tea','Sugar cane']]},
  'Swan Pizza':{type:'pie',paper:cream,colour:coal,accent:'#c62525',items:[
    ['Classics','Pepperoni','Cheese','Hawaiian','Deluxe','Meat lovers'],
    ['Specialty','Tandoori chicken','Paneer','Butter chicken','Veggie','BBQ chicken'],sides]},
  'DQ Grill & Chill':{type:'burger',paper:'#fff9e4',colour:'#192c4f',accent:'#25609a',items:[
    ['Grill','Stackburger','Cheeseburger','Chicken strips','Fries','Onion rings'],
    ['Blizzard','Oreo','Cookie dough','Reese’s','Chocolate chip','Strawberry'],
    ['Chill','Dipped cone','Banana split','Sundae','Shake','DQ cake'],sides]},
  '香满楼':{paper:'#3d201c',colour:cream,accent:'#bd3426',type:'pot',items:[
    ['火锅汤底','Mushroom','Tomato','Sichuan','Mala','Two flavours'],
    ['四川菜','Spicy chicken','Fish','Pork','Tofu','Eggplant'],ingredients]},
  'Kismet':{paper:'#232324',colour:cream,accent:'#ecc449',type:'curry',items:[curries,biryani,naan,
    ['Tandoori','Chicken tikka','Chicken legs','Paneer tikka','Kebab','Mixed grill']]},
  'QING SHU':{paper:'#f7f4e8',colour:coal,accent:'#ad3423',type:'pot',items:[
    ['Soup base','Spicy beef bone','Tomato','Mushroom','Dry mix','Spicy dry pot'],ingredients]},
  'SOUPER':{paper:'#132923',colour:cream,accent:'#da9d4f',type:'pot',items:[
    ['Hot pot','Original','Beef','Tomato','Mushroom','Spicy'],ingredients,green]},
  'AUNTY’S KITCHEN':{paper:'#b82123',colour:cream,accent:'#fdba4b',type:'curry',items:[
    ['Chicken','Butter chicken','Chicken biryani','Tandoori chicken','Chicken tikka','Karahi'],biryani,naan,sides]},
  'Cluck Clucks':{paper:'#181617',colour:cream,accent:'#e99242',type:'fried',items:[
    ['Chicken & waffles','Classic','Hot','Boneless','Waffle sandwich','Waffle fries'],chicken,sides]},
  'Shawerma Plus':{paper:'#282226',colour:cream,accent:'#ee816f',type:'wrap',items:[wraps,
    ['Plates','Chicken','Beef','Falafel','Mixed kebab','Shawerma bowl'],
    ['Saj','Family platter','Chicken','Beef','Mixed','Falafel'],sides,
    ['Combos','Wrap and fries','Falafel plate','Shawerma wrap','Chicken and rice','Kebab']]},
  'Roosters':{paper:'#1a1919',colour:cream,accent:'#e6a13f',type:'fried',items:[chicken,
    ['Chicken platters','Thighs','Legs','Breasts','Tenders','Wings'],burgers,
    ['Pizza','Cheese','Pepperoni','Chicken','Vegetarian','Wings combo'],sides]},
  'Tandoori Zaika':{paper:'#222239',colour:cream,accent:'#f3b346',type:'curry',items:[
    ['Tandoori','Chicken tikka wrap','Tandoori chicken','Chicken tikka','Paneer tikka','Tandoori naan'],curries,biryani]},
  'Molly Bloom’s':{paper:'#152b1c',colour:cream,accent:'#deb950',type:'burger',items:[
    ['Pub favourites','Fish and chips','Shepherd’s pie','Wings','Club sandwich','Fries'],burgers,sides]},
  'Mom’s Pan-Fried Bun':{type:'bun',paper:cream,colour:coal,accent:'#cc3215',items:[
    ['Pan-fried buns','Pork','Beef','Mixed vegetables','Shrimp','Pork and cabbage'],
    ['Dumplings','Pork and chives','Beef and onion','Pork and corn','Chilli oil','Wonton soup'],wok]},
  'HERO TEA':{paper:'#fffaf2',colour:coal,accent:'#e24313',type:'tea',items:[tea,green,
    ['Fresh tea','Jasmine','Oolong','Peach oolong','Black tea','Cheese foam']]},
  'Baba Grill':{type:'bbq',paper:'#241f1d',colour:cream,accent:'#d44025',items:[
    ['Chicken grill','Half chicken','Quarter chicken','Spicy chicken','Chicken rice','Chicken wings'],wraps,sides]},
  'Fresh Burrito':{type:'wrap',paper:'#222b23',colour:cream,accent:'#91ae2c',items:[
    ['Burritos','Chicken adobo','Steak','Pulled pork','Bean','Veggie'],
    ['Bowls','Chicken','Beef','Carnitas','Black bean','Guacamole'],
    ['Tacos','Chicken','Ground beef','Fish','Bean','Street corn']]},
  'Slap Burgers':{type:'burger',paper:'#eafffa',colour:coal,accent:'#197c7a',items:[burgers,
    ['Chicken','Crispy chicken','Spicy chicken','Tenders','Nuggets','Chicken burger'],sides]},
  'DINE STINATION':{type:'noodles',paper:'#221f1c',colour:cream,accent:'#c97032',items:[rice,wok,
    ['House specials','Spicy fish','Crispy pork','Mapo tofu','Sliced beef','Sichuan chicken']]},
  'Yunshang Rice Noodle':{type:'noodles',paper:'#fff9ed',colour:coal,accent:chilli,items:[
    ['Rice noodles','Chicken broth','Tomato broth','Spicy broth','Beef slices','Fish fillet'],
    ['Braised chicken','Original','Mild','Spicy','Extra spicy','Braised tofu']]},
  'HOU KEE':{type:'bbq',paper:'#f8eacc',colour:coal,accent:chilli,items:[
    ['Longjiang rice','Pork hock','Braised pork','Roast duck','Pork belly','Soy chicken'],rice,wok]},
  'Fantastic! WOK':{type:'bbq',paper:'#fff1d6',colour:coal,accent:chilli,items:[rice,wok,
    ['BBQ','Roast duck','BBQ pork','Soy sauce chicken','Roast pork','Combination'],
    ['Specials','Congee','Egg noodles','Beef and broccoli','BBQ pork rice','Vegetables']]}
}
export const menuBoards=(title:string,n:number)=>Array.from({length:n},(_,i)=>title+' menu '+i)

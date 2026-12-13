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
  'PIZZA DEPOT':{type:'pie',paper:'#fff6e8',colour:'#bb2a24',accent:'#276040',items:[
    ['Pizza','Canadian','Meat lovers','Greek','Garden veggie','Build your own'],
    ['Specialty','Tandoori paneer','Shahi paneer','Peri peri chicken','Butter chicken','Panzerotti'],
    ['Sides','Classic wings','Boneless wings','Garlic sticks','Cheesy bread','Soft drinks']]},
  'SHAWARMA ROYALE':{type:'wrap',paper:'#292320',colour:'#fff7e2',accent:'#dc342f',items:[
    ['Wraps','King chicken','Queen chicken','Beef and lamb','Falafel','Zaatar crunch'],
    ['Bowls','Chicken','Royale','Shish tawooq','Beef and lamb','Mixed'],
    ['Meals','King chicken','Mix family platter','Shawarma poutine','Fries','Soft drinks']]},
  'GLADIATOR BURGER':{type:'burger',paper:'#211f20',colour:'#f9eedf',accent:'#e72c42',items:[
    ['Burgers','Gladiator','Warrior','Undefeated','Portobello','Chicken Shield'],
    ['Steak','Steak sandwich','Cheesesteak','Spicy steak','Chicken steak','Combos'],sides]},
  'BOWL’D UP':{type:'wrap',paper:'#f2ebd3',colour:'#214e32',accent:'#bd602b',items:[
    ['Bowls','Bulgogi','Green goddess','Sesame crunch','Pesto veggie','Build your own'],
    ['Sliders','OG Shack melt','Jalapeño inferno','Triple cheese','Smokey BBQ','Seol after dark'],
    ['More','Pesto veggie wrap','Mixed berries','Dipped berries','Smoothies','Drinks']]},
  'BURGER KING':{type:'burger',paper:'#f7efdb',colour:'#441b0f',accent:'#ce4c27',items:[
    ['Burgers','Whopper','Double Whopper','Whopper Jr.','Bacon King','Cheeseburger'],
    ['Chicken','Original Chicken','Chicken Jr.','Nuggets','Chicken fries','Chicken sandwich'],
    ['Sides','Fries','Mozzarella fries','Onion rings','Poutine','Soft drinks']]},
  'BROWN DONKATSU':{type:'fried',paper:'#432619',colour:cream,accent:'#efae5a',items:[
    ['Brown katsu','Pork loin','Chicken','Cheese','Pork and chicken','Tofu'],
    ['Sauce','Original','Spicy','Curry','Creamy','Extra sauce'],
    ['Noodles','Udon','Spicy udon','Soba','Pork loin combo','Drinks']]},
  'The Bingsu':{type:'cake',paper:'#e9f5f1',colour:'#383435',accent:'#547e9d',items:[
    ['Bingsu','Mango','Injeolmi','Black sesame','Tiramisu','Matcha'],
    ['Waffles','Fruit explosion','Cookies & cream','Ice cream','Chocolate','Croffle'],
    ['Korean teas','Honey lemon','Quince','Ginger','Honey plum','Jujube']]},
  'Ye House':{type:'bun',paper:'#2c201d',colour:cream,accent:'#f05635',items:[
    ['Dumplings','Steamed','Pan fried','Pork','Vegetable','Dumpling soup'],
    ['Dim sum','Pork buns','Salted egg bun','Sticky rice','Steamed rolls','Congee'],
    ['Soup','Wonton soup','Pork wontons','Rice porridge','Steamed rice','Tea']]},
  'Kabob Shack':{type:'bbq',paper:'#1e1f21',colour:cream,accent:'#a8e178',items:[
    ['Kabobs','Chicken Shahi','Chicken Kofta','Chaplee','Creamy chicken','Bihari'],
    ['Plates','Basmati rice','Salad','Pulao','Mughlai chicken','Karahi'],
    ['Sides','Wings','Chicken strips','Naan','Fries','Soft drinks']]},
  'GOL’S LANZHOU NOODLE':{type:'noodles',paper:'#aa2023',colour:cream,accent:'#fbd78b',items:[
    ['Hand pulled','Lanzhou beef','Braised beef','Dan dan','Zha jiang','Extra beef'],
    ['Stir fried','Beef chow mein','Chicken','Lamb','Vegetables','Noodles'],
    ['Sides','Wood ear salad','Cucumber salad','Braised egg','Cold beef','Drinks']]},
  'MIZU':{type:'pot',paper:'#2e2828',colour:cream,accent:'#c68a57',items:[
    ['Pork','Pork with chili','Bamboo shoots','Braised pork rib','Pork belly','Dried tofu'],
    ['Stir fry','Pork & peppers','Chicken','Seafood','Tofu','Vegetables'],
    ['Soup','Soup noodles','Rice','Noodles','Soup','Drinks']]},
  'Asakusa':{type:'noodles',paper:'#ffeac5',colour:coal,accent:chilli,items:[
    ['Ramen','Tonkotsu','Shoyu','Spicy red dragon','Extra noodles','Combo'],
    ['Donburi','Unagi','Yakiniku pork','Mapo tofu','Teriyaki chicken','Oyako'],
    ['Sides','Steamed rice','Egg','Appetizer','Dessert','Drinks']]},
  'iPho':{type:'noodles',paper:'#f5eeda',colour:'#2e2b29',accent:'#285236',items:[
    ['Phở','Đặc biệt','Rare beef','Flank','Brisket','Beef balls'],
    ['Vermicelli','Grilled pork','BBQ pork','Spring roll','Meatballs','Lemongrass'],
    ['Starters','Fresh rolls','Crispy rolls','Pork skewers','Sauce','Drinks']]},
  'PIZZA NOVA':{type:'pie',paper:'#085844',colour:cream,accent:'#ef7350',items:[
    ['Pizza','Cheese','Doppio pepperoni','Deluxe','Vegetable','Panzerotti'],
    ['Sizes','Small','Medium','Large','X-Large','Party'],
    ['Sides','Chicken wings','Garlic bread','Meatballs','Dipping sauce','Soft drinks']]},
  'Mel’s Diner':{type:'burger',paper:'#ede4d1',colour:coal,accent:'#c62e2a',items:[
    ['Breakfast','Big Mel','Hungry Mel','Eggs Benedict','Breakfast poutine','Meat lovers skillet'],
    ['Griddle','Buttermilk stack','Cinnamon roll','French toast','Belgian waffle','Chicken & waffles'],
    ['Classics','Original burger','Build a burger','French fries','Omelette','Milkshakes']]},
  'ONNURI':{type:'pot',paper:'#242527',colour:cream,accent:'#f0c852',items:[
    ['Korean fusion','Bulgogi','Spicy pork','Spicy bulgogi','Tang suyook','Tteokbokki'],
    ['Fried chicken','Garlic soy','Sweet and spicy','Snowing cheese','Fried wings','Boneless'],
    ['Soup','Pork bone soup','Tower stew','Samsun champong','Steamed rice','Drinks']]},
  'momoya':{type:'sushi',paper:'#e9dfc9',colour:'#352918',accent:'#ae3422',items:[
    ['Sushi','Inari nigiri','Onigiri','Salmon roll','Tuna roll','California roll'],
    ['Starters','Agadashi tofu','Ebi shumai','Karaage','Gyoza','Takoyaki'],
    ['House rolls','Tiger dragon','Shrimp tempura','Yam avocado','Spider roll','Salmon avocado']]},
  '香辣小馆':{type:'noodles',paper:'#fff2da',colour:'#313031',accent:'#aa2633',items:[
    ['Noodles','Braised beef','Tomato and egg','Ground pork','Pork soup','Cold chicken'],
    ['Rice noodles','Hot and sour','Spicy beef','Pork','Braised beef','Rice'],
    ['Sides','Wonton soup','Stir fried pork','Vegetables','Bottled tea','Water']]},
  'machi machi':{type:'tea',paper:'#efe6d5',colour:'#3a393a',accent:'#a9634b',items:[
    ['Milk tea','Black milk tea','Panna cotta','Crème brûlée','Mini taro balls','Matcha milk'],
    ['Smoothies','Strawberry milk','Cheese cloud','Mango','Matcha','Red bean'],
    ['Fresh tea','Fruit jasmine','Grapefruit plum','Green tea slush','Buckwheat milk','Strawberry']]},
  'bb.q VILLAGE':{type:'fried',paper:'#124130',colour:cream,accent:'#eada9b',items:[
    ['Fried chicken','Golden fried','Honey garlic','Secret sauce','Special spice','Boneless'],
    ['Wings','Golden fried','Classic','Feel crunch','Secret sauce','Spicy'],
    ['Sides','Fries & dip','Secret fries','Hot spicy fries','Rice','Cold drinks']]},
  'Song’s Lamian':{type:'noodles',paper:'#30241e',colour:cream,accent:'#db9652',items:[
    ['Beef lamian','Traditional','Braised beef','Pickled cabbage','Sliced noodles','Extra beef'],
    ['Hand pulled','Vegetable','Pork','Soybean paste','Egg','Extra egg'],
    ['Specials','Beef soup','Sliced beef','Braised egg','Pork noodles','Cold drinks']]},
  '嘿 · 鐵板堂':{type:'noodles',paper:'#33241d',colour:cream,accent:'#f8ac64',items:[
    ['Rice','Teppan beef','Pepper rice','Beef brisket','Tomato and egg','Smoked chicken'],
    ['Noodles','Chongqing pork','Beef and tomato','Pickled cowpea','Seafood','Rice noodles'],
    ['Sides','Takoyaki','Wontons','Seasoned egg','Smoked chicken','Soft drinks']]},
  'CoCo':{type:'tea',paper:'#f5ead7',colour:'#292828',accent:'#d1601d',items:[
    ['Milk tea','Pearl milk tea','Jasmine','3 Guys','Brown sugar','Pearl latte'],
    ['Fruit tea','Bubble GaGa','Grapefruit','Passion fruit','Mango','Lemon'],
    ['Smoothies','Chunky mango','Mango pomelo','Mango sago','Taro','Matcha']]},
  'Lily Turkish Cuisine':{type:'wrap',paper:'#efe7d2',colour:'#453624',accent:'#994523',items:[
    ['Anatolian','Gyro sandwich','Sujuk tost','Beef gyro wrap','Veggie wrap','Cabbage rolls'],
    ['Meals','Gyro rice','Musakka','Lamb liver','Vegan plate','Eggplant stew'],
    ['Sides','Lentil soup','Signature soup','Pumpkin dessert','Rice','Cold drinks']]},
  'YANG YUM':{type:'fried',paper:'#252222',colour:cream,accent:'#f9d084',items:[
    ['Yang Yum box','Original crispy','Red','White','Half and half','Honey butter'],
    ['Rice','Yangyum rice','Chicken dosirak','Bulgogi kimbap','Mini kimbap','Chicken handroll'],
    ['Sides','Tteokbokki','Handroll','Snowy chicken','Rice','Drinks']]},
  'Foodie Fruitie':{type:'sushi',paper:'#2d352c',colour:cream,accent:'#c6db5b',items:[
    ['Rice','Chicken fried rice','Pork curry','Chicken curry','Fried rice','Teriyaki'],
    ['Sushi','Spicy salmon roll','Crispy salmon','Maki','Sushi roll combo','Sashimi'],
    ['Drinks','Mango tea','Milk tea','Taro','Iced tea','Lemon tea']]},
  'NAIJA JOLLOF':{type:'curry',paper:'#fffaf1',colour:coal,accent:'#da6120',items:[
    ['Jollof rice','Chicken','Fish','Turkey','Asun','Plantain'],
    ['Rice and stew','Ayamashe','Tomato stew','Fried rice','White rice','Chicken'],
    ['Sides','Puff puff','Plantain','Moi moi','Meat pie','Malt drink']]},
  'LooBapBap':{type:'sushi',paper:'#312d2e',colour:cream,accent:'#f3905d',items:[
    ['Bap','Bulgogi','Chicken','Spicy pork','Tofu','BBQ eel'],
    ['Kimbap','LooBapBap','Dragon','Bulgogi','Tuna','Crab avocado'],
    ['Extras','Shrimp bap','Eel kimbap','Tteokbokki','Cream cheese','Pear drink']]},
  'TOP CHICKEN':{type:'fried',paper:'#251f1c',colour:'#ffdfaa',accent:'#fbb579',items:[
    ['Original','Boneless','Bone-in','Drumsticks','Wings','Green onion'],
    ['Sides','Honey butter fries','Corn cheese','Cheese balls','Fried kimmari','Rose rice cake'],
    ['To share','Whole chicken','Half chicken','Wings with fries','Rice cake soup','Cold drinks']]},
  'NOW TEA':{type:'tea',paper:'#403836',colour:cream,accent:'#edc894',items:[
    ['Milk tea','Now Tea Trio','Now Tea Duo','Pearl milk tea','Tie Guan Yin','Rose oolong'],
    ['Green tea','Osmanthus','Brown rice','Lychee','Peach','Jasmine'],
    ['Favourites','Pearl taro','Grass jelly','Chocolate','Black milk tea','Green milk tea']]},
  'Kabob Place':{type:'bbq',paper:'#222527',colour:'#f6eee3',accent:'#f59a54',items:[
    ['Persian kabob','Koobideh','Joojeh','Vaziri','Sultani','Bakhtiari'],
    ['Platters','Lamb shank','Ghormeh sabzi','Double Joojeh','Mini Koobideh','Family platter'],
    ['Wraps','Chicken Joojeh','Beef Koobideh','Mixed kabob','Fries','Basmati rice']]},
  'BerryBir & Beans':{type:'tea',paper:'#f3efdb',colour:'#154938',accent:'#933969',items:[
    ['Bowls','Acai Bliss','Pacific Spy','Banana','Dragon Dream','Mango Berry'],
    ['Matcha','Strawberry','Iced matcha','Mango matcha','Pink Elixir','Miami Vibe'],
    ['Signatures','Build your own','Brazilian acai','Green bowl','BrüNana','Chocolate bowl']]},
  'MANNA’S':{type:'curry',paper:'#f3e4cb',colour:'#363433',accent:'#b64621',items:[
    ['Dum biryani','Chicken','Cashew paneer','Vegetable','Egg roast','Cashew mushroom'],
    ['Kothu','Egg','Chicken','Lamb','Vegetable','Seafood'],
    ['Street food','Dhaba samosa','Hakka noodles','Fried rice','Gongura tikka','Ghee roast']]},
  'THE REDBOX':{type:'noodles',paper:'#252325',colour:'#fff6d9',accent:'#eb4831',items:[
    ['Noodles','Desi street','Hakka','Hot garlic','Schezwan','Chef special'],
    ['Chicken','Chilli chicken','Dragon chicken','Chicken 65','Pakora','Majestic'],
    ['Shrimp','Garlic pepper','Chilli shrimp','Shrimp 65','Manchuria','Schezwan']]},
  'MYUNG GA':{type:'noodles',paper:'#28241e',colour:'#f2e7cd',accent:'#fead6e',items:[
    ['Soups','Pork bone soup','Beef rib soup','Spicy beef soup','Bean paste stew','Kimchi stew'],
    ['Rice','Bibimbap','Bulgogi','Spicy pork','Kimchi fried rice','Rice cakes'],
    ['Noodles','Jajangmyeon','Jjamppong','Tangsuyook','Dumplings','Japchae']]},
  'KEN':{type:'sushi',paper:'#f5eacd',colour:coal,accent:'#972d2f',items:[
    ['Sashimi','Salmon','Tuna','Butterfish','Octopus','Scallop'],
    ['Sushi','Maki','Salmon pizza','Nigiri','Dragon roll','California roll'],
    ['Starters','Agedashi tofu','Shrimp tempura','Gyoza','Veggie tempura','Edamame']]},
  'HOOLAND':{type:'tea',paper:'#224f43',colour:'#f4d6a7',accent:'#fcddc5',items:[
    ['Drinks','Hong Kong milk tea','Yuenyeung','Lemon tea','Coffee','Iced milk tea'],
    ['Snacks','Pineapple bun','French toast','Egg waffle','Curry fish balls','Pork chop bun'],
    ['Cafe','Baked rice','Soy noodles','Beef brisket','Macaroni soup','Chicken rice']]},
  'HEYTEA':{type:'tea',paper:'#ece8df',colour:'#332e2e',accent:'#346657',items:[
    ['Fruit','Grape boom','Mango boom','Strawberry','Peach','Lemon'],
    ['Milk tea','Jasmine','Roasted oolong','Brown sugar bobo','Matcha','Black tea'],
    ['Toppings','Cheese foam','Bobo','Coconut jelly','Grape jelly','Sago']]},
  'TAHINI’S':{type:'wrap',paper:'#ffefe1',colour:'#2b263f',accent:'#b81136',items:[
    ['Shawarma','Chicken','Falafel','Beef','Mixed','Chicken bites'],
    ['Wraps','Jamaican jerk','Butter chicken','Original','Blueberry','Spicy chicken'],
    ['Bowls','Butter chicken','Chicken rice','Chicken salad','Falafel rice','Chicken fries']]},
  'Gong cha':{type:'tea',paper:'#fff8ef',colour:'#2d2521',accent:'#991223',items:[
    ['Milk tea','Pearl milk tea','Brown sugar oolong','Taro','Matcha','Milk foam'],
    ['Fruit tea','Mango splash','Peach','Grapefruit','Passion fruit','Lychee'],
    ['Toppings','Pearls','Pudding','Grass jelly','Basil seeds','Coconut jelly']]},
  'TSUJIRI':{type:'cake',paper:'#f7f3e9',colour:'#323329',accent:'#526727',items:[
    ['Tea','Matcha','Hojicha','Sencha','Genmaicha','Yuzu tea'],
    ['Parfaits','Matcha','Red bean','Shiratama','Sakura','Soft serve'],
    ['Cakes','Matcha roll','Yuzu cheesecake','Strawberry lychee','Matcha cheesecake','Hojicha roll']]},
  'POPULAR PIZZA':{type:'pie',paper:'#b9212b',colour:'#fff9df',accent:'#f3dc71',items:[
    ['Pizza','Cheese','Pepperoni','Hawaiian','Meat lovers','Veggie'],
    ['Specialty','Tandoori chicken','Butter chicken','Paneer','BBQ chicken','Shahi paneer'],sides]},
  'Poketopia':{type:'sushi',paper:'#fafff9',colour:'#243731',accent:'#c35d43',items:[
    ['Poké','Salmon','Spicy salmon','Salmon and tuna','Tuna','Spicy tuna'],
    ['Bowls','Tofu','Grilled chicken','Karaage','Cooked shrimp','Breaded shrimp'],
    ['Extras','Spicy mayo','Garlic aioli','Avocado','Edamame','Seaweed']]},
  'KUROKI':{type:'pot',paper:'#211916',colour:'#fff8db',accent:'#e6b766',items:[
    ['Shabu shabu','Pork','Beef','Lamb','Seafood','Vegetables'],ingredients,
    ['Sides','Rice','Udon','Noodles','Mushrooms','Bean curd']]},
  'O.Hime':{type:'cake',paper:'#f8e6ea',colour:'#573e37',accent:'#ad6871',items:[
    ['Cakes','Strawberry','Mango','Blueberry','Chocolate','Bento cake'],
    ['Dessert','Mochi','Chiffon','Cheesecake','Fresh cream','Macarons'],
    ['Drinks','Mochi milk tea','Matcha','Fruit tea','Brown sugar','Oreo yogurt']]},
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

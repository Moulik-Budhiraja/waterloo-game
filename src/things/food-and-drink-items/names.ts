import {literal} from '../localized-text-system/index.ts'
import {locale} from '../localized-text-system/screen.ts'
import {recipe} from './state.ts'

// In the order of the ledger in catalogue.ts, whose English names stay the identifiers.
const french:Record<string,string>={
  coffee:'Café filtre|Latte|Thé chaud|Chocolat chaud',
  bottle:'Boisson gazeuse|Eau|Soda au gingembre|Boisson pour sportifs',
  straw:'Thé au lait aux perles|Thé fruité à la mangue|Frappé au taro|Latte au matcha',
  short:'Thé en canette|Cola|Boisson énergisante|Lager sans alcool',
  tall:'Lager|Bière brune|Cidre|Pale ale',
  pint:'Lager légère|Ale ambrée|Stout|Bière en fût sans alcool',
  roll:'Shawarma|Burrito|Gyros|Roulé au falafel',
  takeout:'Poulet sur riz|Poulet sur frites|Combo de poulet|Poutine',
  slice:'Pizza au fromage|Pizza au pepperoni|Pizza aux légumes|Pizza aux champignons',
  wedge:'Sandwich aux œufs|Sandwich au thon|Sandwich à la viande fumée|Sandwich tomate et laitue',
  pressed:'Sandwich au fromage fondant|Panini poulet et pesto|Panini au rôti de bœuf|Panini aux œufs',
  burger:'Hamburger au bœuf|Hamburger au poulet croustillant|Hamburger aux haricots noirs|Hamburger au poisson',
  bowl:'Pho|Biryani|Bibimbap|Chili',
  hinge:'Sushis|Fruits|Raviolis chinois|Salade de pâtes',
  dome:'Salade César|Salade au fromage de chèvre|Salade de haricots|Salade de concombres',
  cone:'Cornet à la fraise|Cornet à la vanille|Cornet au chocolat|Cornet à la mangue',
  bakery:'Biscuit|Muffin|Beignet|Pâté jamaïcain',
  foil:'Croustilles|Maïs soufflé|Bretzels|Croustilles de plantain',
  bar:'Barre au chocolat|Barre d’avoine|Barre aux dattes|Barre protéinée',
  carton:'Lait|Boisson d’avoine|Jus|Lait au chocolat',
  tub:'Yogourt|Fromage cottage|Houmous|Salade de pommes de terre',
  tin:'Haricots|Pois|Pêches|Soupe',
  produce:'Pomme|Poire|Poivron|Tomate',
  frozen:'Manioc|Pois|Raviolis chinois|Légumes mélangés',
  plate:'Cari et riz|Œufs et rôties|Pâtes|Riz jollof et poulet'
}
/** A food or drink as the player reads it. */
export function foodName(key:string){
  const [form,place]=key.split('-'),name=french[form]?.split('|')[Number(place)-1]
  return name&&locale()==='fr-CA'?literal(name,'fr-CA'):literal(recipe(key).name,'en-CA')
}

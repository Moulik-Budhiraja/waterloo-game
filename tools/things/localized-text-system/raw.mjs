import ts from 'typescript'

// The raw helpers show a value as it is in every language. They are for names, posts and other data, so words written
// in the code must not reach one. These owners may still hand them their own wording.
export const spoken=[
  // Residents' own lines, which wait for the speech work.
  'src/things/smoking-and-vaping/perform.ts','src/things/reputation-and-gossip/'
]
const rawKeys=new Set(['city.dialog.original','interaction.action.original'])
const wrappers=new Set(['literal','verbatim','String','original'])
// A sentence or a label rather than an identifier.
const wording=node=>ts.isStringLiteralLike(node)&&/^\p{Lu}.*\p{L}|\p{L}+ \p{L}/u.test(node.text)
const name=node=>ts.isPropertyAccessExpression(node)?node.name.text:ts.isIdentifier(node)?node.text:undefined
const scoped=node=>ts.isFunctionLike(node)||ts.isBlock(node)||ts.isSourceFile(node)||ts.isForOfStatement(node)||ts.isForStatement(node)
const called=(call,names)=>ts.isIdentifier(call.expression)&&names.has(call.expression.text)

export function rawText(root){
  const calls=[],prompts=[],assigned=[],bindings=new Map(),found=[]
  // Every binding by name, so an identifier can be followed to the nearest scope that declares it.
  function bind(id,value){
    let scope=id.parent
    while(!scoped(scope)||scope===id.parent&&ts.isFunctionDeclaration(scope)&&scope.name===id)scope=scope.parent
    const list=bindings.get(id.text)??[]
    list.push({scope,...value});bindings.set(id.text,list)
  }
  ;(function read(node){
    if(ts.isCallExpression(node))calls.push(node)
    if(ts.isVariableDeclaration(node)&&ts.isIdentifier(node.name))bind(node.name,{value:node.initializer})
    if(ts.isFunctionDeclaration(node)&&node.name)bind(node.name,{value:node})
    if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isIdentifier(node.left))assigned.push(node)
    // The prompt of a loose object.
    if(ts.isPropertyAssignment(node)&&node.name.getText(root)==='promptText')prompts.push(node.initializer)
    if(ts.isParameter(node)&&ts.isIdentifier(node.name))bind(node.name,{of:node.parent,index:node.parent.parameters.indexOf(node),value:node.initializer})
    ts.forEachChild(node,read)
  })(root)
  function lookup(id){
    for(let scope=id.parent;scope;scope=scope.parent){
      const hit=bindings.get(id.text)?.find(b=>b.scope===scope)
      if(hit)return hit
    }
  }
  const label=fn=>fn.name&&ts.isIdentifier(fn.name)?fn.name:ts.isVariableDeclaration(fn.parent)?fn.parent.name:
    ts.isPropertyAssignment(fn.parent)?fn.parent.name:undefined
  function outcomes(fn,each){
    if(fn.body&&!ts.isBlock(fn.body))return each(fn.body)
    ;(function read(node){
      if(ts.isReturnStatement(node)&&node.expression)each(node.expression)
      else if(!ts.isFunctionLike(node))ts.forEachChild(node,read)
    })(fn.body??fn)
  }
  // Follow a value back to the words it can hold.
  function words(node,seen=new Set()){
    if(!node||seen.has(node))return
    seen.add(node)
    const go=n=>words(n,seen)
    if(ts.isStringLiteralLike(node)){if(/\p{L}{2}/u.test(node.text))found.push(node)}
    else if(ts.isTemplateExpression(node)){
      if([node.head,...node.templateSpans.map(s=>s.literal)].some(t=>/\p{L}{2}/u.test(t.text)))found.push(node)
      else for(const s of node.templateSpans)go(s.expression)
    }else if(ts.isConditionalExpression(node)){go(node.whenTrue);go(node.whenFalse)}
    else if(ts.isBinaryExpression(node)){
      if(node.operatorToken.kind!==ts.SyntaxKind.AmpersandAmpersandToken)go(node.left)
      go(node.right)
    }else if(ts.isParenthesizedExpression(node)||ts.isAsExpression(node)||ts.isNonNullExpression(node)||ts.isSatisfiesExpression(node))go(node.expression)
    else if(ts.isObjectLiteralExpression(node))for(const p of node.properties)go(ts.isPropertyAssignment(p)?p.initializer:undefined)
    else if(ts.isArrayLiteralExpression(node))node.elements.forEach(go)
    else if(ts.isElementAccessExpression(node))go(node.expression)
    else if(ts.isPropertyAccessExpression(node)){
      // A field of a table written in this file, such as verbs.open.
      const table=ts.isIdentifier(node.expression)?lookup(node.expression)?.value:undefined
      let value=table
      while(value&&(ts.isAsExpression(value)||ts.isSatisfiesExpression(value)))value=value.expression
      if(value&&ts.isObjectLiteralExpression(value))
        go(value.properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText(root)===node.name.text)?.initializer)
    }else if(ts.isIdentifier(node)){
      const hit=lookup(node)
      if(hit?.of)passed(hit,seen)
      else if(hit?.value&&!ts.isFunctionLike(hit.value))go(hit.value)
      if(hit)for(const {left,right} of assigned)if(left.text===node.text&&lookup(left)===hit)go(right)
    }else if(ts.isCallExpression(node)){
      if(called(node,wrappers))go(node.arguments[0])
      else if(ts.isPropertyAccessExpression(node.expression)&&/^(slice|replace|replaceAll|toUpperCase|toLowerCase|trim|join|at)$/.test(node.expression.name.text))
        go(node.expression.expression)
      else if(ts.isIdentifier(node.expression)){
        let fn=lookup(node.expression)?.value
        if(fn&&ts.isFunctionLike(fn))outcomes(fn,go)
      }else for(const a of node.arguments)if(wording(a))go(a) // A lookup written elsewhere, such as words('Stop','Arrêter').
    }
  }
  // A parameter holds whatever this file passes to its function.
  function passed({of,index,value},seen){
    words(value,seen)
    const own=label(of)
    if(own)for(const call of calls)if(name(call.expression)===own.text&&(!ts.isIdentifier(call.expression)||
      [of,own.parent].includes(lookup(call.expression)?.value)||lookup(call.expression)?.value===of))words(call.arguments[index],seen)
  }
  for(const call of calls){
    const [first,second,third]=call.arguments
    if(called(call,new Set(['ref']))&&first&&ts.isStringLiteralLike(first)&&rawKeys.has(first.text)){
      if(second&&ts.isObjectLiteralExpression(second))
        for(const p of second.properties)words(ts.isPropertyAssignment(p)?p.initializer:p.name)
    }else if(called(call,new Set(['original'])))words(first)
    // An offer's label is shown raw unless it is a reference or brings its own text.
    else if(called(call,new Set(['action']))&&third)words(third)
    // A string for a page or a notice is shown raw too.
    else if(/(^|\.)city\.(notify|show)$/.test(call.expression.getText(root)))
      for(const text of [first,...name(call.expression)==='show'?[second]:[]])if(text)words(text)
  }
  prompts.forEach(text=>words(text))
  return [...new Set(found)]
}

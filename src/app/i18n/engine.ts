// Compose interface text from the active locale definition.
//
// A definition is {id, label, catalog, rules}. Only the catalog and the rules
// differ per language, so adding one means adding a definition file and a
// registry entry in locales.ts. See zh-CN.js for a complete example.

let active={id:'en',catalog:{},rules:{}}

export function useLocale(definition){
  active=definition??{id:'en',catalog:{},rules:{}}
  return active
}
export function activeLocale(){return active}

// Only compose known UI labels. Unknown terms, model IDs and file names stay intact.
export function translate(text:string){
  if(typeof text!=='string'||!/[a-zA-Z]/.test(text))return text
  const key=text.trim()
  if(!key||key.length>600)return text
  const result=compose(key)
  return result===key?text:text.replace(key,()=>result)
}

// A composed label keeps no space between two Han characters: "拇趾" + " 亮度".
function tidy(text:string){return text.replace(/(\p{Script=Han}) (?=\p{Script=Han})/gu,'$1')}

function compose(key){
  const {catalog,rules}=active
  if(Object.hasOwn(catalog,key))return catalog[key]
  // Already localized text (a rendered value, a typed project name) must survive untouched.
  if((rules as any).guard?.test(key))return key
  for(const [pattern,replacement] of (rules as any).templates??[])if(pattern.test(key))return key.replace(pattern,replacement)
  const joiner=(rules as any).joiner??' · '
  if(key.includes(joiner))return key.split(joiner).map(part=>compose(part)).join(joiner)
  // Shortcut suffixes stay in place: "Save project (⌘S)".
  const hotkey=key.match(/^(.+) (\([^()]+\))$/)
  if(hotkey)return compose(hotkey[1])+' '+hotkey[2]
  if((rules as any).restore){
    const match=key.match((rules as any).restore.pattern)
    if(match&&Object.hasOwn(catalog,match[1]))return (rules as any).restore.render(catalog[match[1]])
  }
  for(const [suffix,end] of Object.entries((rules as any).suffixes??{})){
    if(!key.endsWith(suffix))continue
    const base=key.slice(0,-suffix.length)
    const label=compose(base)
    if(label!==base)return tidy(label+end)
  }
  for(const [prefix,start] of Object.entries((rules as any).prefixes??{})){
    if(!key.startsWith(prefix))continue
    const base=key.slice(prefix.length)
    const label=compose(base)
    if(label!==base)return tidy(start+label)
  }
  // A prefix that stays translated even when the rest is a value or a name.
  for(const [prefix,start] of Object.entries((rules as any).glued??{})){
    if(key.startsWith(prefix)&&key.length>prefix.length)return tidy(start+key.slice(prefix.length))
  }
  for(const group of (rules as any).qualifiers??[]){
    if(!key.startsWith(group+' '))continue
    const field=key.slice(group.length+1)
    if(Object.hasOwn(catalog,field)&&Object.hasOwn(catalog,group))return catalog[group]+joiner+catalog[field]
  }
  return key
}

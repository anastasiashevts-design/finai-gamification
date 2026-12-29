// node dais/build.cjs ../dais-prototypes  (DAIS template with npm ci installed)
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(process.argv[2]||'../dais-prototypes')
const req=require('node:module').createRequire(path.join(root,'package.json'))
const React=req('react'), h=React.createElement
const {renderToStaticMarkup}=req('react-dom/server')
const sheet=new (req('styled-components').ServerStyleSheet)()
const lib=path.join(root,'node_modules/@daisforge/ui')
const version=req(lib+'/package.json').version
const render=element=>renderToStaticMarkup(sheet.collectStyles(element))
const component=n=>req(lib+'/components/'+n+'/index.cjs')
const templates={}
for(const size of ['s','xs']){
 for(const view of ['secondary','accent','positive','clear']){
  templates[view+size]=render(h(component('Button').Button,{view,size,text:'TEXT',className:'d-action'}))
 }
}
for(const view of ['default','accent','positive']){
 templates[view]=render(h(component('Badge').Badge,{view,size:'xs',transparent:true,pilled:true,text:'TEXT'}))
}
for(const name of ['Checkbox','Radiobox']){
 templates[name]=render(h(component(name)[name],{size:'m',view:'accent',id:'FIELD',name:'NAME',value:'VALUE',label:'LABEL'}))
  .replaceAll(':R0:','FIELD').replace(/ aria-describedby="[^"]*"/g,'')
}
const {SegmentProvider,SegmentGroup,SegmentItem}=component('Segment')
for(let selected=0;selected<4;selected++){
 templates['offers'+selected]=render(h(SegmentProvider,{selected:[String(selected)],singleSelectedRequired:true,onChangeSelected:()=>{}},
  h(SegmentGroup,{selectionMode:'single',hasBackground:true,size:'s'},[0,1,2,3].map(i=>
   h(SegmentItem,{key:i,value:String(i),label:'OFFER'+i,size:'s',view:'secondary','data-p':'offer'+i})))))
}
// Keep native calendar controls in the statically rendered DAIS range.
const rangeNames=['from','to']
templates.pilotDates=render(h(component('DatePicker').DatePickerRange,{
 size:'s',label:'Фактические даты пилота или акции'
})).replace(/<input type="hidden"[^>]*>/g,'').replace(/<input [^>]+>/g,input=>{
 const name=rangeNames.shift()
 return input.replace(/ aria-(labelledby|describedby)="[^"]*"/g,'')
  .replace('value=""',`type="date" name="${name}" aria-label="${name==='from'?'Начало':'Окончание'} пилота или акции" value="DATE_${name}"`)
})
const finai=req('@salutejs/sdds-finai')
for(const value of [0,17,25,33,50,67,75,80,83,100]){
 const {Progress,ProgressBarCircular}=component('Progress')
 templates['pathProgress'+value]=render(h(Progress,{value,view:"accent",valuePlacement:'none',hasValue:false}))
 templates['pathRing'+value]=render(h(ProgressBarCircular,{value,size:'xs',view:value===100?'positive':'accent',hasTrack:true}))
}
const icons=req('@salutejs/plasma-icons')
for(const icon of ['SunOutline','ContrastMaxOutline','Drag','SettingsOutline','FullscreenOn','FullscreenOff','RowHeightFill']){
 templates[icon]=render(h(icons['Icon'+icon],{size:'xs',color:'currentColor'}))
}
templates.registrySearch=render(h(finai.TextField,{
 id:'psearch',className:'registrySearch',size:'xs',appearance:'clear',type:'search',
 defaultValue:'SEARCH_VALUE',placeholder:'Поиск','aria-label':'Поиск',autoComplete:'off',
 contentLeft:h(icons.IconSearch,{size:'xs',color:'currentColor'})
})).replace('value="SEARCH_VALUE"','value=""').replace(/ aria-(labelledby|describedby)="[^"]*"/g,'')
templates.registryTools=render(h(component('Toolbar').Toolbar,{
 orientation:'horizontal',hasShadow:false,size:'s',className:'registryTools',role:'group','aria-label':'Инструменты таблицы'
},'TOOLS'))
for(const kind of ['TextField','TextArea']){
 templates[kind]=render(h(finai[kind],{id:'FIELD',name:'NAME',size:'s',defaultValue:'VALUE',placeholder:'HINT',...(kind==='TextArea'?{rows:3}:{})}))
  .replace(/ aria-(labelledby|describedby)="[^"]*"/g,'')
}
for(const [count,current] of [[7,4],[2,0],[2,1]]){
 const items=Array.from({length:count},(_,i)=>({title:'TITLE_'+i,indicator:i+1,height:'60px'}))
 templates['steps'+count+'_'+current]=render(h(component('Steps').Steps,{
  items,current,size:'l',orientation:'vertical',hasLine:true,hasContent:'none'
 }))
}
templates.supportAvatar=render(h(component('Avatar').Avatar,{size:'s',shape:'circled',customText:'КМ','aria-hidden':true}))
for(let current=0;current<5;current++){
 const items=['Черновик','Отправлен в реестр','Отправлен в SberDocs','Подведение итогов','Завершён']
  .map(title=>({title,height:'52px',completedItemView:'positive'}))
 templates['life'+current]=render(h(component('Steps').Steps,{
  items,current,size:'m',orientation:'vertical',hasLine:true,hasContent:'none',
  itemView:current===4?'positive':'warning'
 }))
}
templates.approvalAvatar=render(h(component('Avatar').Avatar,{size:'l',shape:'circled',customText:'КК',className:'approvalAvatar','aria-hidden':true}))
for(const view of ['default','accent','positive']){
 for(const size of ['m','s']){
  templates[view+size]=render(h(component('Badge').Badge,{view,size,transparent:true,pilled:true,text:'TEXT'}))
 }
}
// Keep the DAIS table structure and styles for dynamic, locally stored rows.
const widths={
 registry:[32,330,220,188,170,212,220,220,190,210,190,210,180,190,220,190,200],
 targets:[48,240,108,160,100,120,130,180],monitor:[48,310,185],
 actual:[230,160,150,175,165,190],monitorActual:[230,175,165,190]
}
for(const [name,sizes] of Object.entries(widths)){
 const columns=sizes.map((width,i)=>({id:'col'+i,label:'HEADER_'+i,width,enableSorting:false,enableResizing:false}))
 const sample=Object.fromEntries(columns.map(({id},i)=>[id,'VALUE_'+i]))
 const html=render(h(component('TableSDDS').TableSDDS,{columns,data:[{id:'sample',...sample}],className:'tblwrap',size:'s',borderVariant:'all',stickyHeader:true}))
 const row=html.match(/<tbody[^>]*>(.*?)<\/tbody>/)?.[1]
 if(!row||!row.includes('VALUE_0'))throw Error('Unexpected TableSDDS markup')
 templates[name]={shell:html.replace(row,'PILOT_ROWS'),row}
}
const css=sheet.getStyleTags().replace(/<[^>]+>/g,'').replace(/data-styled[^\n]*\n/g,'').replaceAll('/*!sc*/','')
const tokens=fs.readFileSync(path.join(root,'node_modules/@sddsjs/sdds_finai/css/sdds_finai_default__light.css'),'utf8')
const used=new Set([...css.matchAll(/var\((--[\w-]+)/g)].map(m=>m[1]))
const light=tokens.split('\n').filter(line=>{
 const key=line.trim().split(':')[0]
 return used.has(key)||/^(@media|:root|  :root|\s*})/.test(line)
})
const header='/* Generated by dais/build.cjs from @daisforge/ui '+version+' */\n'
// Use the same FinAI release for component and prototype theme tokens.
for(const file of ['theme.css','finai.css','../pilots.css','../index.html']){
 const source=fs.readFileSync(path.join(__dirname,file),'utf8')
 for(const [,key] of source.matchAll(/var\((--[\w-]+)/g))used.add(key)
}
const dark=fs.readFileSync(path.join(root,'node_modules/@sddsjs/sdds_finai/css/sdds_finai_default__dark.css'),'utf8')
 .split('\n').filter(line=>used.has(line.trim().split(':')[0])&&line.includes('#'))
fs.writeFileSync(__dirname+'/ui.css',header+light.join('\n')+'\n:root[data-theme="dark"]{\n'+dark.join('\n')+'\n}\n'+css)
fs.writeFileSync(__dirname+'/ui.js',header+'const daisUI = '+JSON.stringify(templates,null,2)+';\n')
sheet.seal()

// Refresh cached templates and their styles together when the prototype changes.
const {createHash}=require('node:crypto')
const project=path.resolve(__dirname,'..')
const page=path.join(project,'index.html')
let html=fs.readFileSync(page,'utf8')
for(const file of ['dais/ui.js','dais/ui.css','dais/finai.css','dais/theme.css','pilots.css','pilot-sections.js','pilot-examples.js']){
 const rev=createHash('sha256').update(fs.readFileSync(path.join(project,file))).digest('hex').slice(0,12)
 html=html.replace(new RegExp('"'+file.replace('.','\\.')+'(?:[?]v=[^"]*)?"'),'"'+file+'?v='+rev+'"')
}
fs.writeFileSync(page,html)

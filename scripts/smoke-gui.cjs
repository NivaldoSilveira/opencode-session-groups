const Module=require('module');
const nodes=[];
const mk=(k)=>(a,b)=>{ // flexible: (props,children) or (text,props)
  if(typeof a==='string')return{k,text:a,...(b||{})};
  return{k,...(a||{}),children:b||[]};};
const ui=new Proxy({},{get:(_,k)=>mk(k)});
const reg={};
const plugin={defineWindow:(f)=>f};
const orig=Module._load;
Module._load=function(r,...x){if(r==='@opencode/plugin')return plugin;if(r==='@opencode/ui')return ui;return orig.call(this,r,...x)};
const defineFn=require('./gui/init.js');
const stores={};
const sig=()=>{let v=0;return{Fire(){v++},Version:()=>v}};
const ed=(t='')=>{let v=0,x=t;return{Text:()=>x,SetText(s){x=s;v++},Focus(){},Version:()=>v}};
const sessions={data:[
 {id:'s1',title:'Alpha',projectID:'p1',location:{directory:'C:\\a'},metadata:{group:'Work'},time:{created:1e12,updated:1.1e12}},
 {id:'s2',title:'Beta',projectID:'p1',location:{directory:'C:\\a'},metadata:{},time:{created:1e12,updated:1.2e12}},
 {id:'s3',title:'Sub',parentID:'s1',projectID:'p1',location:{directory:'C:\\a'},time:{created:1,updated:2}}]};
const calls=[];
const svc={
 Store:{Value:(n,d)=>{let v=d,ver=0;return{Get:()=>v,Set:(x)=>{v=x;ver++;stores[n]=x},Version:()=>ver}}},
 Server:{Resource:(p)=>p.startsWith('/api/session')?{status:'ready',json:sessions,generation:1}:{status:'ready',json:[{id:'p1',canonical:'C:\\a',name:'a',icon:{color:'blue'}}],generation:1},
  Invalidate(){},OnEvent:()=>({Connect(){}}),EncodeUri:encodeURIComponent,
  RequestAsync:async(m,p,b)=>{calls.push([m,p,b]);return{ok:true,status:200,json:{id:'s2',title:'Beta',metadata:{}}}}},
 Dialog:{Open(){},Close(){},SelectAsync:async()=>'Work',ConfirmAsync:async()=>true,PromptAsync:async()=>'New'},
 Toast:{Info(){},Success(){},Error(a,b){console.log('ERR',a,b)}},Tabs:{Open(x){calls.push(['open',x])}},Layout:{OpenPanel(){}},
 Menu:{OpenAsync:async()=>'move'},Sessions:{Routed:()=>null},I18n:{Locale:()=>({tag:'pt-BR'})}};
const ctx={id:'x',options:{},GetService:(n)=>svc[n],CreateSignal:sig,CreateEditor:ed,
 AddDialog:(s)=>reg['d:'+s.id]=s,AddPanel:(s)=>reg['p:'+s.id]=s,AddTitlebarItem:(s)=>reg['t:'+s.id]=s,AddCommand:(s)=>reg['c:'+s.id]=s};
defineFn(ctx);
console.log(Object.keys(reg));
const view={Memo:(k,v,b)=>b()};
const dump=(n,d=0)=>{if(!n)return;const p='  '.repeat(d);if(n.text!==undefined)console.log(p+n.k+': '+n.text);else console.log(p+n.k);(n.children||[]).forEach(c=>dump(c,d+1))};
const tree=reg['d:organizer'].render(view,{data:{}});
dump(tree);
(async()=>{
 // exercise: move session s2 via menu then select
 const find=(n,f)=>{if(!n)return;if(f(n))return n;for(const c of n.children||[]){const r=find(c,f);if(r)return r}};
 const menu=find(tree,n=>n.k==='button'&&n.text==='⋯');
 menu.onPress();await new Promise(r=>setTimeout(r,50));
 console.log(JSON.stringify(calls));
 const dtree=reg['d:organizer'].render(view,{data:{}});
 const plus=find(dtree,n=>n.k==='iconButton'&&n.icon==='plus');
 plus.onPress();
 console.log('form:');dump(reg['d:organizer'].render(view,{data:{}}));
})();

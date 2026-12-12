import {stops,links,route} from './graph.mjs';
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
for(const field of ['from','to']){
  for(const [id,[name]] of Object.entries(stops)) el(field).add(new Option(name,id));
  const target=params.get(field);
  el(field).value=Object.hasOwn(stops,target)?target:(field==='from'?'entry':'stage');
}
el('lift').checked=params.get('lift')==='closed';
el('ramp').checked=params.get('ramp')==='closed';
el('stepFree').checked=params.get('stairs')!=='ok';
const ns='http://www.w3.org/2000/svg';
const smallMap={entry:[170,34],court:[170,102],garden:[61,162],ramp:[61,266],
  lift:[170,218],stage:[170,365],hall:[275,162],landing:[275,266]};
let currentRoute=null;
let currentClosures=new Set();
function draw(tag,attrs,content){
  const e=document.createElementNS(ns,tag);
  for(const [key,val] of Object.entries(attrs))e.setAttribute(key,String(val));
  if(content)e.textContent=content;
  el('map').append(e);
}
function paint(result,closed){
  el('map').replaceChildren();
  const narrow=el('map').clientWidth<525;
  const coords=id=>narrow?smallMap[id]:stops[id].slice(1);
  el('map').setAttribute('viewBox',narrow?'0 0 340 415':'0 0 650 390');
  if(narrow){
    draw('rect',{x:11,y:125,width:102,height:188,rx:24,fill:'#dce6c8'});
    draw('rect',{x:231,y:125,width:95,height:188,rx:8,fill:'#e5decb'});
  }else{
    draw('rect',{x:125,y:34,width:385,height:106,rx:38,fill:'#dce6c8'});
    draw('rect',{x:130,y:265,width:380,height:83,rx:8,fill:'#e5decb'});
    draw('text',{x:315,y:57,'text-anchor':'middle',class:'area'},'NORTH GARDEN');
    draw('text',{x:336,y:347,'text-anchor':'middle',class:'area'},'SOUTH WING');
  }
  const active=new Set(result?.steps.map(s=>s.edge[4]));
  for(const [a,b,,kind,name] of links){
    const [x1,y1]=coords(a), [x2,y2]=coords(b);
    const shut=closed.has(name);
    draw('line',{x1,y1,x2,y2,stroke:shut?'#a65a44':active.has(name)?'#316942':'#687b69','stroke-width':active.has(name)?7:3,'stroke-dasharray':shut?'3 7':active.has(name)?'none':'7 4','stroke-linecap':'round'});
    if(shut){const x=(x1+x2)/2,y=(y1+y2)/2;draw('circle',{cx:x,cy:y,r:12,fill:'#994532'});draw('path',{d:'M '+(x-4)+' '+(y-4)+' l 8 8 m 0 -8 l -8 8',fill:'none',stroke:'white','stroke-width':2.5});}
    if(kind==='stairs')draw('text',{x:narrow?296:326,y:narrow?227:301,'text-anchor':'middle'},'Steps');
  }
  for(const [id,[name]] of Object.entries(stops)){
    const [x,y]=coords(id);
    const endpoint=[el('from').value,el('to').value].includes(id);
    draw('circle',{cx:x,cy:y,r:endpoint?10:5.5,fill:endpoint?'#193f31':'#fffef8',stroke:'#34513f','stroke-width':2});
    if(endpoint)draw('circle',{cx:x,cy:y,r:3,fill:'#d6f5a7'});
    draw('text',{x,y:y+(narrow?21:24),'text-anchor':'middle'},name);
  }
}
function read(){
  const closed=new Set();
  if(el('lift').checked)closed.add('East lift');
  if(el('ramp').checked)closed.add('Garden ramp');
  const from=el('from').value,to=el('to').value,stepFree=el('stepFree').checked;
  const result=route(from,to,stepFree,closed);
  const journey=stops[from][0]+' to '+stops[to][0];
  el('printRoute').textContent=journey+' · '+(stepFree?'Step-free paths only':'Stairs permitted')+
    (closed.size?'':' · All paths open');
  currentRoute=result;currentClosures=closed;
  el('distance').parentElement.classList.toggle('blocked',!result);
  el('distance').textContent=result?(result.steps.length?result.distance+' m route':'Already at destination'):'No matching route';
  const usesStairs=result?.steps.some(s=>s.edge[3]==='stairs');
  const count=result?.steps.length;
  el('status').textContent=!result?'No path meets these settings. Contact venue staff for an accessible alternative.':
    !count?'Choose another destination to plan a journey.':
    (usesStairs?'Includes stairs':'Step-free')+' · '+count+(count===1?' route segment.':' route segments.');
  const baseline=result&&closed.size?route(from,to,stepFree,new Set()):null;
  const extra=baseline?result.distance-baseline.distance:0;
  el('detour').textContent=closed.size?[...closed].join(' + ')+' closed.'+(extra?' Detour adds '+extra+' m.':''):'';
  el('directions').replaceChildren();
  for(const {to,edge} of result?.steps??[]){const li=document.createElement('li');li.textContent=edge[4]+' to '+stops[to][0]+' · '+edge[2]+' m';el('directions').append(li);}
  el('feedback').textContent='';paint(result,closed);
}
for(const id of ['from','to','lift','ramp','stepFree'])el(id).addEventListener('change',read);
el('share').onclick=async()=>{
  const url=new URL(location.href);url.search='';
  for(const id of ['from','to'])url.searchParams.set(id,el(id).value);
  for(const id of ['lift','ramp'])if(el(id).checked)url.searchParams.set(id,'closed');
  if(!el('stepFree').checked)url.searchParams.set('stairs','ok');
  try{await navigator.clipboard.writeText(url.href);el('feedback').textContent='Route link copied, including closures.';}
  catch{el('feedback').textContent='Route link: '+url.href;}
};
el('print').onclick=()=>window.print();read();
let mapWidth=el('map').clientWidth;
new ResizeObserver(()=>{const width=el('map').clientWidth;if(width!==mapWidth){mapWidth=width;paint(currentRoute,currentClosures);}}).observe(el('map'));

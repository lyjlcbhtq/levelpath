import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stops, route} from "./graph.mjs";

// Exercise the same change handlers that prepare the map, the directions
// and the printed handout. Check the print visibility rules separately.
const controls=new Map();
class Element {
  constructor(){this.children=[];this.clientWidth=650;this.parentElement={classList:{toggle(){}}};}
  setAttribute(){}
  add(){}
  append(child){this.children.push(child);}
  replaceChildren(){this.children=[];}
  addEventListener(type,fn){this[type]=fn;}
}
function el(id){
  if(!controls.has(id))controls.set(id,new Element());
  return controls.get(id);
}
globalThis.location={search:""};
globalThis.document={getElementById:el,createElementNS:()=>new Element(),createElement:()=>new Element()};
globalThis.Option=class{};
globalThis.ResizeObserver=class{observe(){}};
await import("./app.mjs");

test("Paper route uses explicit journey text instead of ambiguous native form controls",async()=>{
  const css=await readFile(new URL("./style.css",import.meta.url),"utf8");
  const html=await readFile(new URL("./index.html",import.meta.url),"utf8");
  const print=css.slice(css.indexOf("@media print")).replace(/\s+/g,"");
  assert.match(print,/\.access[^{}]*\{display:none/);
  assert.match(print,/\.endpoints[^{}]*\{display:none/);
  assert.match(print,/#printRoute\{display:block/);
  assert.match(html,/id="printRoute"/);
});

test("A permitted stairs detour remains distinct from a blocked step-free journey on paper",()=>{
  el("from").value="entry";el("to").value="stage";
  el("lift").checked=true;el("ramp").checked=true;
  el("stepFree").checked=false;el("stepFree").change();
  assert.equal(el("distance").textContent,"72 m route");
  assert.match(el("status").textContent,/Includes stairs/);
  assert.match(el("printRoute").textContent,/Welcome desk to Workshop.*Stairs permitted/);
  assert.match(el("detour").textContent,/East lift \+ Garden ramp closed/);
  el("stepFree").checked=true;el("stepFree").change();
  assert.equal(el("distance").textContent,"No matching route");
  assert.match(el("printRoute").textContent,/Step-free paths only/);
  assert.equal(el("directions").children.length,0);
});

test("The lift lobby is distinct from the lift, including the reverse trip",()=>{
  el("from").value="stage";el("to").value="lift";
  el("lift").checked=false;el("ramp").checked=false;
  el("stepFree").checked=true;el("to").change();
  assert.equal(el("distance").textContent,"8 m route");
  assert.match(el("status").textContent,/1 route segment\./);
  assert.equal(el("directions").children[0].textContent,"East lift to Lift lobby · 8 m");
});

test("Every paper route names both stops and the selected stair policy across all 512 configurations",()=>{
  for(const from of Object.keys(stops))for(const to of Object.keys(stops))
    for(const stepFree of [true,false])for(let mask=0;mask<4;mask++){
      el("from").value=from;el("to").value=to;
      el("stepFree").checked=stepFree;
      el("lift").checked=!!(mask&1);el("ramp").checked=!!(mask&2);
      el("from").change();
      const closed=new Set(["East lift","Garden ramp"].filter((_,i)=>mask&(1<<i)));
      const result=route(from,to,stepFree,closed);
      const header=el("printRoute").textContent;
      assert.ok(header?.startsWith(stops[from][0]+" to "+stops[to][0]));
      assert.ok(header.includes(stepFree?"Step-free paths only":"Stairs permitted"));
      const directions=el("directions").children;
      assert.equal(directions.length,result?.steps.length??0);
      for(const leg of directions)assert.doesNotMatch(leg.textContent,/^(.+) to \1 ·/);
      assert.equal(el("status").textContent.includes("Includes stairs"),!!result?.steps.some(s=>s.edge[3]==="stairs"));
    }
});

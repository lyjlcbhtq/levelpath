import test from 'node:test';
import assert from 'node:assert/strict';
import {route,stops,links} from './graph.mjs';
for(const [name,stepFree,closed,expected] of [
  ['Open lift',true,[],66],['Lift outage, ramp open',true,['East lift'],115],
  ['Both closed, no step-free route',true,['East lift','Garden ramp'],null],
  ['Stairs allowed during dual outage',false,['East lift','Garden ramp'],72],
  ['Ramp outage only',true,['Garden ramp'],66],
]){
  test(name,()=>assert.equal(route('entry','stage',stepFree,new Set(closed))?.distance??null,expected));
}
test('same stop and invalid stop',()=>{assert.equal(route('hall','hall',true,new Set()).distance,0);assert.equal(route('fake','stage',true,new Set()),null);});
test('All 512 combinations are symmetric and respect restrictions',()=>{
  for(const from of Object.keys(stops))for(const to of Object.keys(stops))for(const stepFree of [true,false])for(const mask of [0,1,2,3]){
    const closed=new Set(['East lift','Garden ramp'].filter((_,i)=>mask&(1<<i)));
    const res=route(from,to,stepFree,closed);
    assert.equal(res?.distance,route(to,from,stepFree,closed)?.distance);
    if(res){let at=from;let total=0;for(const leg of res.steps){assert.equal(leg.from,at);at=leg.to;total+=leg.edge[2];assert.ok(links.includes(leg.edge));assert.ok(!closed.has(leg.edge[4]));if(stepFree)assert.notEqual(leg.edge[3],'stairs');}assert.equal(total,res.distance);assert.equal(to,at);}
  }
});
test('Every computed distance matches an independent all-pairs reference',()=>{
  const ids=Object.keys(stops);
  for(const stepFree of [true,false])for(const mask of [0,1,2,3]){
    const closed=new Set(['East lift','Garden ramp'].filter((_,i)=>mask&(1<<i)));
    const d=ids.map(a=>ids.map(b=>a===b?0:Infinity));
    for(const [a,b,dist,kind,name] of links){
      if(closed.has(name)||(stepFree&&kind==='stairs'))continue;
      const i=ids.indexOf(a),j=ids.indexOf(b);d[i][j]=d[j][i]=dist;
    }
    for(let k=0;k<ids.length;k++)for(let i=0;i<ids.length;i++)for(let j=0;j<ids.length;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
    for(let i=0;i<ids.length;i++)for(let j=0;j<ids.length;j++)assert.equal(route(ids[i],ids[j],stepFree,closed)?.distance??Infinity,d[i][j]);
  }
});

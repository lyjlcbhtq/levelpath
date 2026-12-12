// Coordinates describe the sample venue diagram. Distance is independently recorded per link.
export const stops = {
  entry: ['Welcome desk', 82, 202], court: ['Courtyard', 225, 202],
  garden: ['North garden', 225, 89], ramp: ['Ramp landing', 445, 89],
  lift: ['Lift lobby', 415, 202], stage: ['Workshop', 570, 202],
  hall: ['South hall', 225, 314], landing: ['Stair landing', 445, 314],
};
export const links = [
  ['entry','court',30,'level','Entrance walk'], ['court','garden',22,'level','Garden walk'],
  ['garden','ramp',43,'ramp','Garden ramp'], ['ramp','stage',20,'level','Upper gallery'],
  ['court','lift',28,'level','East corridor'], ['lift','stage',8,'lift','East lift'],
  ['court','hall',15,'level','South passage'], ['hall','landing',12,'stairs','South stairs'],
  ['landing','stage',15,'level','Upper landing'],
];
export function route(from, to, stepFree, closed) {
  if (!Object.hasOwn(stops,from) || !Object.hasOwn(stops,to)) return null;
  const best = new Map([[from, 0]]);
  const visited = new Set();
  const previous = new Map();
  while (true) {
    const next = [...best].filter(([id]) => !visited.has(id)).sort((a,b) => a[1]-b[1])[0];
    if (!next) return null;
    const [id, cost] = next;
    if (id === to) break;
    visited.add(id);
    for (const edge of links) {
      const [a,b,d,kind,name] = edge;
      if (closed.has(name) || (stepFree && kind === 'stairs') || (a !== id && b !== id)) continue;
      const other = a === id ? b : a;
      if (cost+d < (best.get(other) ?? Infinity)) {
        best.set(other,cost+d); previous.set(other,{id,edge});
      }
    }
  }
  const steps=[];
  for (let id=to; id!==from;) {
    const leg=previous.get(id);
    steps.unshift({from:leg.id, to:id, edge:leg.edge});
    id=leg.id;
  }
  return {distance:best.get(to),steps};
}

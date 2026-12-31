// The 87 hand-written ingredients first, then 130 more, then what a variant adds.
import { items as own } from "./data.mjs";
import { extra, cols, icons } from "./more.mjs";
import { changes } from "./changes.mjs";
const gone = new Set(changes.remove), stays = l => l.filter(id => !gone.has(id));
for (const x of changes.add) { cols[x.id] = x.column; icons[x.id] = x.icon ?? icons[x.like]; }
export const all = [...own, ...extra, ...changes.add].filter(x => !gone.has(x.id)).map(x => {
  const y = { ...x, ...changes.change[x.id] };
  if (changes.change[x.id]?.column !== undefined) cols[x.id] = y.column;
  return { ...y, loves: stays(y.loves), clashes: stays(y.clashes) };
});

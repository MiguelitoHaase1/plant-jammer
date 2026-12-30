// The 87 hand-written ingredients first, then 130 more.
import { items as own } from "./data.mjs";
import { extra } from "./more.mjs";
export const all = [...own, ...extra];

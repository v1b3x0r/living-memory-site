import { test } from "node:test";
import assert from "node:assert/strict";
import { start, simulate, inspect } from "../lib/lifecycle-preview.ts";

test("use protects purchased time and refreshes only to 21 days", () => {
  const paid = simulate(start, "extend", 30);
  assert.equal(paid.until, 51);
  assert.equal(simulate(paid, "use").until, 51);
  assert.equal(simulate(simulate(paid,"wait",45),"use").until,66);
});
test("one day asleep, with and without checkout minimum", () => {
  const asleep = simulate(start, "wait", 22);
  assert.equal(simulate(asleep,"use"), asleep);
  assert.equal(simulate(asleep,"extend",30), asleep);
  assert.deepEqual(simulate(asleep,"revive"),{day:22,until:70,spent:30});
  assert.deepEqual(simulate(asleep,"revive",0,0),{day:22,until:43,spent:3});
});
test("no fee cap, deletion after 365 days asleep is final", () => {
  const last = simulate(start,"wait",385);
  assert.equal(inspect(last,30).total,1092);
  const removed = simulate(last,"wait",1);
  assert.equal(inspect(removed,30).stage,"deleted");
  assert.equal(simulate(removed,"revive"),removed);
});

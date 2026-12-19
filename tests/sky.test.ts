import assert from "node:assert/strict";
import test from "node:test";
import { skyAt } from "../lib/sky.ts";

test("Rooftop follows the visitor's local clock across all three transitions", () => {
  assert.deepEqual([0, 6, 7, 16, 17, 19, 20, 23].map(skyAt),
    ["night", "night", "day", "day", "dusk", "dusk", "night", "night"]);
});

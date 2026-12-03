import { test } from "node:test";
import assert from "node:assert/strict";
import { msrpFor, PRICE_SHEET_CONTROLS } from "../src/lib/price-sheet";
import { salePriceFor } from "../src/lib/sale";

// December 2026 (Kyle, 2026-12-03): the twelve spotlight homes are priced from
// the December sheet's surcharge ($3.25 single / $3.40 sectional per sq ft)
// with retail at 190% of dealer cost, and shown at 25% off that retail.
// Pinned so a change to the controls is a deliberate, reviewed change.
const EXPECTED: Array<[model: string, retail: number, sale: number]> = [
  ["1452H21081", 71511, 53633],
  ["1666H32085", 87872, 65904],
  ["1676H32091", 105274, 78956],
  ["2840H32024", 103935, 77951],
  ["2852H32170", 122001, 91501],
  ["2864H32060", 138983, 104237],
  ["1456H22P01", 67683, 50762],
  ["1666H32P01", 81649, 61237],
  ["1676H32P01", 88092, 66069],
  ["2844H32P01", 99139, 74354],
  ["2856H32P01", 109670, 82253],
  ["2868H42P01", 128932, 96699],
];

test("December 2026 controls: $3.25 / $3.40 surcharge, retail at 190%", () => {
  assert.equal(PRICE_SHEET_CONTROLS.singleSurchargePerSqft, 3.25);
  assert.equal(PRICE_SHEET_CONTROLS.sectionalSurchargePerSqft, 3.4);
  assert.equal(PRICE_SHEET_CONTROLS.msrpMultiplier, 1.9);
});

test("the twelve spotlight homes carry the December retail and 25%-off sale prices", () => {
  for (const [model, retail, sale] of EXPECTED) {
    assert.equal(msrpFor(model), retail, `${model} retail`);
    assert.equal(salePriceFor(retail, 25), sale, `${model} sale`);
  }
});

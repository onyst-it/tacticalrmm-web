import assert from "node:assert/strict";
import test from "node:test";
import { coverage, escrowNotice } from "../src/utils/recoveryCoverage.js";

test("coverage follows the protector and volume, including unlettered volumes", () => {
  const records = [
    { drive: "D:", volume: "first", id: "p1" },
    { drive: "D:", volume: "first", id: "p2" },
  ];
  const results = coverage(
    [
      {
        DriveLetter: "E:",
        VolumeID: "first",
        RecoveryProtectors: ["p1", "p2"],
      },
      { DriveLetter: "D:", VolumeID: "another", RecoveryProtectors: ["p1"] },
      { DriveLetter: "", VolumeID: "third", RecoveryProtectors: ["a", "b"] },
    ],
    records,
  );
  assert.deepEqual(
    results.map((v) => v.attention),
    [false, true, true],
  );
  assert.match(results[0].state, /2 of 2/);
  assert.match(results[2].label, /third/);
});

test("distinguish unknown, decrypted, missing recovery protection and partial records", () => {
  const r = coverage(
    [
      { DriveLetter: "C:", Protectors: ["tpm"] },
      { ConversionStatus: 0, RecoveryProtectors: [] },
      { ConversionStatus: 1, RecoveryProtectors: [] },
      { RecoveryProtectors: ["a", "b", "b"] },
    ],
    [{ id: "a" }],
  );
  assert.match(r[0].state, /unknown/);
  assert.equal(r[1].attention, false);
  assert.match(r[2].state, /No recovery/);
  assert.match(r[3].state, /1 of 2/);
  assert.equal(r[3].attention, true);
  assert.match(escrowNotice("no_source"), /Only inventory/);
  assert.match(escrowNotice("conflict"), /preserved/);
});

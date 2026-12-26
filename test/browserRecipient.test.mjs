import test from "node:test";
import assert from "node:assert/strict";
import {
  browserRecipient,
  checkRecords,
} from "../src/utils/browserRecipient.js";

test("the browser only exports a new public recipient", async () => {
  const first = await browserRecipient();
  assert.equal(first.key.extractable, false);
  assert.equal(first.key.algorithm.modulusLength, 3072);
  assert.notEqual(first.recipient, (await browserRecipient()).recipient);
});

test("match every protector before displaying a batch", () => {
  const records = [{ id: "one" }, { id: "two" }];
  checkRecords(records, records);
  assert.throws(() => checkRecords(records, [records[0]]));
  assert.throws(() => checkRecords(records, records.slice().reverse()));
});

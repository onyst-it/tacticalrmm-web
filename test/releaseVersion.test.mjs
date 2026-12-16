import assert from "node:assert/strict";
import test from "node:test";
import { isNewerStableRelease } from "../src/utils/releaseVersion.js";

test("orders three- and four-part stable releases numerically", () => {
  assert.ok(isNewerStableRelease("2.12.0.2", "2.12.0.1"));
  assert.ok(isNewerStableRelease("2.12.0.10", "2.12.0.9"));
  assert.ok(isNewerStableRelease("2.12.1.0", "2.12.0.3"));
  assert.ok(isNewerStableRelease("v1.6.2", "1.6.1.4"));
  assert.equal(isNewerStableRelease("1.6.1", "1.6.1.0"), false);
  assert.equal(isNewerStableRelease("1.6.1.0", "1.6.1"), false);
  assert.equal(isNewerStableRelease("1.6.1", "1.6.1.4"), false);
  assert.equal(isNewerStableRelease("1.6.2", "1.6.1-dev"), false);
  assert.equal(isNewerStableRelease("error", "1.6.1"), false);
  assert.equal(isNewerStableRelease("1.6.2", null), false);
});

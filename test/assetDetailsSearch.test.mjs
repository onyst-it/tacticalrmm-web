import assert from "node:assert/strict";
import test from "node:test";
import {
  indexAssetDetails,
  searchAssetDetails,
} from "../src/utils/assetDetailsSearch.js";

const inventory = indexAssetDetails({
  os: [[{ Caption: "Windows 11 Pro", BuildNumber: "26100" }]],
  usb: [
    [{ Name: "Realtek USB Adapter" }, { ConfigManagerErrorCode: 0 }],
    [{ Name: "USB Hub" }, { ConfigManagerErrorCode: 0 }],
  ],
  network_adapter: [[{ Name: "Realtek Ethernet", Enabled: false }]],
  network_config: [[{ IPAddress: ["10.0.0.10", "fe80::a"] }]],
});

test("counts every property row across all thirteen tabs before a search", () => {
  const tabs = searchAssetDetails(inventory, "  ");
  assert.equal(tabs.length, 13);
  assert.equal(tabs.find(({ name }) => name === "usb").count, 4);
  assert.equal(tabs.find(({ name }) => name === "bios").count, 0);
});

test("filters every category by field name or value and keeps only matching rows", () => {
  const results = searchAssetDetails(inventory, "realTEK");
  assert.deepEqual(
    results.map(({ name, count }) => [name, count]),
    [
      ["usb", 1],
      ["network_adapter", 1],
    ],
  );
  assert.equal(results[0].groups.length, 1);
  assert.deepEqual(
    results[0].groups[0].rows.map(({ key, value }) => [key, value]),
    [["Name", "Realtek USB Adapter"]],
  );
  assert.equal(searchAssetDetails(inventory, "buildnumber 26100")[0].count, 1);
});

test("matches nested and falsy values and handles no matches", () => {
  assert.equal(
    searchAssetDetails(inventory, "fe80::a")[0].name,
    "network_config",
  );
  assert.equal(searchAssetDetails(inventory, "enabled false")[0].count, 1);
  assert.equal(searchAssetDetails(inventory, "errorcode 0")[0].count, 2);
  assert.deepEqual(searchAssetDetails(inventory, "missing asset"), []);
  assert.equal(searchAssetDetails(indexAssetDetails(null), null).length, 13);
});

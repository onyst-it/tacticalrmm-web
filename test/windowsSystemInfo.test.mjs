import assert from "node:assert/strict";
import test from "node:test";
import { systemInfo } from "../src/utils/windowsSystemInfo.js";
import {
  indexAssetDetails,
  searchAssetDetails,
} from "../src/utils/assetDetailsSearch.js";

test("eight system sections exclude protected payloads, retain both drives and network families", () => {
  const a = {
    hostname: "example",
    boot_time: 1760000000,
    wmi_detail: {
      network_config: [
        [{ IPAddress: ["192.0.2.1", "2001:db8::2"], DHCPEnabled: false }],
      ],
      comp_sys: [[{ PCSystemType: 1 }]],
    },
  };
  const data = systemInfo(a, {
    records: [{ sealed: "SENSITIVE" }],
    report: {
      administrators: [{ Account: "Test", Source: "Local", Type: "User" }],
      tpm_ready: false,
      volumes: [
        { DriveLetter: "C:", ConversionStatus: 1 },
        { DriveLetter: "D:", ConversionStatus: 2 },
      ],
      antivirus: [{ Name: "Defense", Version: "1" }],
    },
  });
  const tabs = indexAssetDetails(data);
  assert.equal(tabs.length, 20);
  assert.equal(data.bitlocker[2].Volume, "D:");
  assert.equal(data.bitlocker[0]["TPM ready"], false);
  assert.equal(data.networking[0]["DHCP enabled"], false);
  assert.deepEqual(data.networking[0]["IPv6 address"], ["2001:db8::2"]);
  assert(!JSON.stringify(tabs).includes("SENSITIVE"));
  assert.equal(searchAssetDetails(tabs, "Defense")[0].name, "antivirus");
  assert.equal(
    searchAssetDetails(tabs, "account name")[0].name,
    "local_admins",
  );
});

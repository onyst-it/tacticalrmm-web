// Only index non-secret inventory. In particular, never pass recovery records,
// envelopes, password responses or custom-field values into search.
import { volumeLabel } from "./recoveryCoverage.js";
const unknown = "Not reported";
const display = (v) =>
  v === null || v === undefined || v === "" ? unknown : v;
function date(value) {
  if (!value) return unknown;
  const d = new Date(
    typeof value === "number" && value < 1e12 ? value * 1000 : value,
  );
  return Number.isNaN(d.valueOf()) ? unknown : d.toLocaleString();
}
export function systemInfo(agent, inventory = {}) {
  const w = agent.wmi_detail || {};
  const array = (k) => (w[k] || []).flat().filter(Boolean);
  const first = (k) => array(k)[0] || {};
  const report = inventory?.report || {};
  const computer = first("comp_sys");
  const bios = first("bios");
  const os = first("os");
  const boot = os.SystemDrive || "C:";
  const bootDisk = agent.disks?.find((d) =>
    d.device?.toUpperCase().startsWith(boot.toUpperCase()),
  );
  const formFactors = [
    "Unspecified",
    "Desktop",
    "Mobile",
    "Workstation",
    "Enterprise server",
    "SOHO server",
    "Appliance PC",
    "Performance server",
    "Slate",
  ];
  const license = [
    "Unlicensed",
    "Licensed",
    "Initial grace",
    "Additional grace",
    "Non-genuine grace",
    "Notification",
    "Extended grace",
  ];
  const encryption = [
    "None",
    "AES 128 with diffuser",
    "AES 256 with diffuser",
    "AES 128",
    "AES 256",
    "Hardware",
    "XTS-AES 128",
    "XTS-AES 256",
  ];
  const state = [
    "FullyDecrypted",
    "FullyEncrypted",
    "EncryptionInProgress",
    "DecryptionInProgress",
    "EncryptionPaused",
    "DecryptionPaused",
  ];
  const adapters = array("network_adapter");
  const tpms = [
    {
      "TPM present": display(report.tpm_present),
      "TPM ready": display(report.tpm_ready),
      "Specification version": display(report.tpm_version),
      "Last checked": date(report.collected),
    },
  ];
  for (const v of report.volumes || [])
    tpms.push({
      Volume: volumeLabel(v),
      "Volume identifier": display(v.VolumeID),
      "Recovery protector count": display(v.RecoveryProtectors?.length),
      "Protection status": display(
        ["Off", "On", "Unknown"][v.ProtectionStatus],
      ),
      "Volume status": display(state[v.ConversionStatus]),
      Encryption: display(encryption[v.EncryptionMethod]),
      "Key protector IDs": v.Protectors?.join(", ") || unknown,
      "Recovery key": "Overview → Custom Fields → BitLocker Keys",
    });
  return {
    ...w,
    system_info: [
      {
        "Friendly name": agent.tag || agent.description || agent.hostname,
        Hostname: agent.hostname,
        Manufacturer: display(computer.Manufacturer),
        Model: display(computer.Model),
        "Serial number": display(bios.SerialNumber),
        "Form factor": display(
          formFactors[computer.PCSystemTypeEx || computer.PCSystemType],
        ),
        "WAN IP address": display(agent.public_ip),
        "Last user": display(
          agent.logged_in_username || agent.last_logged_in_user,
        ),
        "Last boot time": date(agent.boot_time || os.LastBootUpTime),
        "Last sync": date(agent.last_seen),
        "Power plan": display(report.power_plan),
      },
    ],
    os: [
      {
        Name: display(os.Caption || agent.operating_system),
        Architecture: display(os.OSArchitecture),
        Build: display(os.BuildNumber),
        "OS release version": display(report.release || os.Version),
        "OS install date": date(os.InstallDate),
        "License status": display(license[report.license]),
      },
      ...(w.os || []),
    ],
    hardware: [
      {
        Motherboard: display(
          first("base_board").Product || first("base_board").Name,
        ),
        Manufacturer: display(first("base_board").Manufacturer),
        "BIOS release date": date(bios.ReleaseDate),
        Processors: array("cpu").map((v) => v.Name),
        "Total RAM (GB)": display(agent.total_ram),
        "Video cards": array("graphics").map((v) => v.Name),
      },
      ...array("mem").map((v) => ({
        "RAM description": display(v.Description || v.PartNumber),
        "RAM memory (bytes)": display(v.Capacity),
        Slot: display(v.DeviceLocator),
      })),
    ],
    storage: [
      {
        "System partition": boot,
        "Free size": display(bootDisk?.free),
        "Free percent":
          bootDisk?.percent != null
            ? (100 - Number(bootDisk.percent)).toFixed(1) + "%"
            : unknown,
      },
      ...array("disk").map((d) => ({
        Drive: display(d.Model),
        Manufacturer: display(d.Manufacturer),
        "Size (bytes)": display(d.Size),
      })),
    ],
    bitlocker: tpms,
    networking: array("network_config")
      .filter((n) => n.IPEnabled || n.IPAddress?.length)
      .map((n) => {
        const adapter =
          adapters.find((a) => a.Index != null && a.Index === n.Index) || {};
        return {
          Name: display(adapter.NetConnectionID || adapter.Name || n.Caption),
          Description: display(n.Description),
          Type: display(adapter.AdapterType),
          "Physical address": display(n.MACAddress),
          "IPv4 address": (n.IPAddress || []).filter((ip) => !ip.includes(":")),
          "IPv6 address": (n.IPAddress || []).filter((ip) => ip.includes(":")),
          Subnet: display(n.IPSubnet),
          Gateway: display(n.DefaultIPGateway),
          DNS1: display(n.DNSServerSearchOrder?.[0]),
          DNS2: display(n.DNSServerSearchOrder?.[1]),
          "DHCP server": display(n.DHCPServer),
          "DHCP enabled": display(n.DHCPEnabled),
          "Lease obtained": date(n.DHCPLeaseObtained),
          "Lease expires": date(n.DHCPLeaseExpires),
        };
      }),
    local_admins:
      report.administrators?.map((v) => ({
        "Account name": v.Account,
        Type: v.Type,
        Source: v.Source,
      })) || [],
    antivirus:
      report.antivirus?.map((v) => ({
        Name: v.Name,
        Version: display(v.Version),
      })) || [],
  };
}

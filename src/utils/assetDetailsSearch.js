import { toDisplayString } from "vue";

const sections = [
  ["os", "OS"],
  ["cpu", "CPU"],
  ["mem", "Memory"],
  ["usb", "USB"],
  ["bios", "BIOS"],
  ["disk", "Disks"],
  ["comp_sys", "Computer System"],
  ["base_board", "Motherboard"],
  ["comp_sys_prod", "Computer System Product"],
  ["network_config", "Network Config"],
  ["graphics", "Graphics"],
  ["desktop_monitor", "Monitors"],
  ["network_adapter", "Network Adapters"],
];

export function indexAssetDetails(details) {
  const visible = details?.system_info
    ? [
        ["system_info", "System Information"],
        ["os", "OS"],
        ["hardware", "Hardware"],
        ["storage", "Storage"],
        ["bitlocker", "BitLocker & TPM"],
        ["networking", "Networking"],
        ["local_admins", "Local Administrators"],
        ["antivirus", "Antivirus"],
        ...sections.slice(1),
      ]
    : sections;
  return visible.map(([name, label]) => {
    const records = details?.[name];
    const groups = (Array.isArray(records) ? records : []).map(
      (record, groupIndex) => {
        const fields = Array.isArray(record) ? record : [record];
        const rows = fields.flatMap((field, fieldIndex) =>
          Object.entries(field && typeof field === "object" ? field : {}).map(
            ([key, value]) => ({
              id: `${fieldIndex}:${key}`,
              key,
              value,
              searchText: `${key} ${toDisplayString(value)}`.toLowerCase(),
            }),
          ),
        );
        return { id: groupIndex, rows };
      },
    );
    return { name, label, groups: groups.filter(({ rows }) => rows.length) };
  });
}

export function searchAssetDetails(sections, query) {
  const terms = (query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  return sections
    .map((section) => {
      const groups = terms.length
        ? section.groups
            .map((group) => ({
              ...group,
              rows: group.rows.filter(({ searchText }) =>
                terms.every((term) => searchText.includes(term)),
              ),
            }))
            .filter(({ rows }) => rows.length)
        : section.groups;
      const count = groups.reduce((total, { rows }) => total + rows.length, 0);
      return { ...section, groups, count };
    })
    .filter(({ count }) => !terms.length || count > 0);
}

export type AgentPlatformType = "windows" | "linux" | "darwin";
export type AgentTab = "mixed" | "server" | "workstation";

export type BatteryState =
  | "charging"
  | "plugged_in"
  | "on_battery"
  | "no_battery"
  | "unknown";

export interface BatteryTelemetry {
  state: BatteryState;
  percent: number | null;
  source?: "ups";
  reported_at: string;
}

export interface Agent {
  id: number;
  agent_id: string;
  hostname: string;
  client: string;
  site: string;
  plat: AgentPlatformType;
  monitoring_type: AgentTab;
  battery_status?: BatteryTelemetry | null;
}

export interface RegistryNode {
  id: string;
  label: string;
  lazy?: boolean;
  children?: RegistryNode[];
  isComputer?: boolean;
  isLoadMore?: boolean;
}
export interface RegistryValue {
  name: string;
  type: string;
  data: string | number | string[];
  newKey?: boolean;
}

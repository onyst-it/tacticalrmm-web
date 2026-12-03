<template>
  <span class="battery-status" role="img" :aria-label="label" tabindex="0">
    <span
      v-if="presentation.tag"
      class="battery-status__tag"
      :class="{ 'battery-status__tag--backup': presentation.backup }"
      aria-hidden="true"
    >
      {{ presentation.tag }}<span v-if="percent !== null">&nbsp;{{ percent }}%</span>
    </span>
    <template v-else-if="presentation.icon">
      <q-icon
        :name="presentation.icon"
        :color="presentation.color"
        :class="{ 'battery-status__icon--rotated': presentation.batteryIcon }"
        size="2.15em"
        aria-hidden="true"
      />
      <span
        v-if="presentation.batteryIcon && percent !== null"
        class="battery-status__percent"
        aria-hidden="true"
      >
        {{ percent }}%
      </span>
    </template>
    <span v-else class="battery-status__unavailable" aria-hidden="true">
      {{ percent === null ? "—" : `${percent}%` }}
    </span>
    <q-tooltip>{{ label }}</q-tooltip>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { BatteryState, BatteryTelemetry } from "@/types/agents";

const props = defineProps<{
  battery?: BatteryTelemetry | null;
  makeModel?: string | null;
}>();

type Presentation = {
  text: string;
  icon?: string;
  color?: string;
  batteryIcon?: boolean;
  tag?: "UPS" | "VM";
  backup?: boolean;
};

const states: Record<BatteryState, Presentation> = {
  charging: {
    text: "Plugged in, charging",
    icon: "mdi-battery-charging-outline",
    color: "positive",
    batteryIcon: true,
  },
  plugged_in: {
    text: "Plugged in, not charging",
    icon: "mdi-battery-outline",
    color: "primary",
    batteryIcon: true,
  },
  on_battery: {
    text: "On battery",
    icon: "mdi-battery-medium",
    color: "warning",
    batteryIcon: true,
  },
  no_battery: {
    text: "No system battery",
    icon: "mdi-power-plug-outline",
    color: "primary",
  },
  unknown: { text: "The operating system did not report the power state" },
};

const upsLabels: Partial<Record<BatteryState, string>> = {
  charging: "UPS on utility power, charging",
  plugged_in: "UPS on utility power",
  on_battery: "UPS supplying backup power",
};

const virtualModel =
  /\b(?:qemu|kvm|vmware|virtualbox|virtual machine|xen hvm domu|bhyve|parallels virtual platform)\b/i;

const percent = computed(() => {
  const value = props.battery?.percent;
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
    ? value
    : null;
});

const presentation = computed<Presentation>(() => {
  const battery = props.battery;
  if (battery?.source === "ups") {
    return {
      text: upsLabels[battery.state] ?? "UPS detected. Power state unavailable",
      tag: "UPS",
      backup: battery.state === "on_battery",
    };
  }
  const state = battery?.state ?? "unknown";
  if (
    virtualModel.test(props.makeModel ?? "") &&
    (state === "no_battery" || (state === "unknown" && percent.value === null))
  ) {
    return {
      text: "Virtual machine. No physical battery telemetry reported",
      tag: "VM",
    };
  }
  if (!battery) return { text: "This agent has yet to report battery telemetry" };
  return states[state] ?? states.unknown;
});

const label = computed(() => {
  const charge = percent.value === null ? "" : `, ${percent.value}%`;
  const timestamp = props.battery?.reported_at;
  if (!timestamp || presentation.value.tag === "VM") {
    return presentation.value.text + charge;
  }
  const time = new Date(timestamp);
  const lastReported = Number.isNaN(time.getTime())
    ? ""
    : ` (last reported ${time.toLocaleString()})`;
  return presentation.value.text + charge + lastReported;
});
</script>

<style scoped>
.battery-status {
  position: relative;
  display: inline-grid;
  place-items: center;
  vertical-align: middle;
  min-width: 3em;
  height: 1.65em;
}

.battery-status__icon--rotated {
  transform: rotate(90deg);
}

.battery-status__percent,
.battery-status__tag,
.battery-status__unavailable {
  font-size: 0.68em;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.battery-status__percent {
  position: absolute;
  left: 50%;
  transform: translateX(-55%);
  border-radius: 0.2em;
  padding: 0 0.12em;
  color: #1f2933;
  background: #f8fafc;
  line-height: 1.05;
}

.battery-status__tag {
  border-radius: 999px;
  padding: 0.15em 0.55em;
  color: #364d61;
  background: #eaf0f5;
  line-height: 1.45;
}

.battery-status__tag--backup {
  color: #694819;
  background: #f5ead3;
}

.battery-status__unavailable {
  color: #5f6e7a;
}

.body--dark .battery-status__percent {
  color: #f8fafc;
  background: #263238;
}

.body--dark .battery-status__tag {
  color: #c1d3e1;
  background: #303e4c;
}

.body--dark .battery-status__tag--backup {
  color: #ebcc92;
  background: #473823;
}

.body--dark .battery-status__unavailable {
  color: #a3afbb;
}
</style>

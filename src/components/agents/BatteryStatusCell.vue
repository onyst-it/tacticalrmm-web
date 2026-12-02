<template>
  <span class="battery-status" role="img" :aria-label="label" tabindex="0">
    <q-icon
      :name="presentation.icon"
      :color="presentation.color"
      :class="{ 'battery-status__icon--rotated': presentation.batteryIcon }"
      size="2.15em"
      aria-hidden="true"
    />
    <span
      v-if="percent !== null"
      class="battery-status__percent"
      aria-hidden="true"
    >
      {{ percent }}%
    </span>
    <q-tooltip>{{ label }}</q-tooltip>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { BatteryState, BatteryTelemetry } from "@/types/agents";

const props = defineProps<{ battery?: BatteryTelemetry | null }>();

const states: Record<
  BatteryState,
  { text: string; icon: string; color: string; batteryIcon: boolean }
> = {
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
    text: "Plugged in, no battery",
    icon: "mdi-power-plug-outline",
    color: "primary",
    batteryIcon: false,
  },
  unknown: {
    text: "Battery status unavailable",
    icon: "mdi-battery-unknown",
    color: "grey-6",
    batteryIcon: true,
  },
};

const presentation = computed(
  () => (props.battery && states[props.battery.state]) || states.unknown,
);
const percent = computed(() => props.battery?.percent ?? null);
const label = computed(() => {
  const charge = percent.value === null ? "" : `, ${percent.value}%`;
  const timestamp = props.battery?.reported_at;
  if (!timestamp) return presentation.value.text + charge;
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
  width: 3em;
  height: 1.65em;
}

.battery-status__icon--rotated {
  transform: rotate(90deg);
}

.battery-status__percent {
  position: absolute;
  left: 50%;
  transform: translateX(-55%);
  border-radius: 0.2em;
  padding: 0 0.12em;
  color: #1f2933;
  background: #f8fafc;
  font-size: 0.68em;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.05;
}

.body--dark .battery-status__percent {
  color: #f8fafc;
  background: #263238;
}
</style>

<template>
  <span
    v-if="isIndefiniteLease(asset)"
    tabindex="0"
    aria-label="Indefinite lease (HaaS)"
  >
    ∞
    <q-tooltip>Indefinite lease (HaaS)</q-tooltip>
  </span>
  <span
    v-else-if="remaining"
    :class="{ 'lease-near-end': remaining.warning }"
    :aria-label="
      remaining.months + ' months remaining. Lease ends ' + remaining.date
    "
  >
    {{ remaining.months }}
    <q-tooltip>{{ remaining.date }}</q-tooltip>
  </span>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { isIndefiniteLease, leaseRemaining } from "@/utils/lease";

const props = defineProps({ asset: { type: Object, required: true } });
const today = ref(new Date());
const remaining = computed(() =>
  leaseRemaining(props.asset.lease_end_date, today.value),
);
let dateTimer;
onMounted(() => {
  dateTimer = window.setInterval(() => {
    const now = new Date();
    if (now.toDateString() !== today.value.toDateString()) today.value = now;
  }, 60000);
});
onUnmounted(() => window.clearInterval(dateTimer));
</script>

<style scoped>
.lease-near-end {
  color: var(--agent-offline-color);
  font-weight: 700;
}
</style>

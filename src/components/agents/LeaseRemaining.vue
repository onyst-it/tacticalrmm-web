<template>
  <span
    v-if="remaining"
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
import { leaseRemaining } from "@/utils/lease";

const props = defineProps({ endDate: String });
const today = ref(new Date());
const remaining = computed(() => leaseRemaining(props.endDate, today.value));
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

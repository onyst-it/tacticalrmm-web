<template>
  <div v-if="!selectedAgent" class="q-pa-sm">No agent selected</div>
  <div v-else-if="!isWindows" class="q-pa-sm">
    Only supported for Windows agents at this time
  </div>
  <div v-else class="column no-wrap" :style="{ height: tabHeight }">
    <q-input
      v-model="query"
      class="q-ma-sm asset-search"
      dense
      outlined
      clearable
      label="Search asset details"
    >
      <template #prepend>
        <q-icon name="search" />
      </template>
    </q-input>

    <q-linear-progress
      v-if="loading"
      indeterminate
      aria-label="Loading asset details"
    />
    <div v-else-if="loadFailed" class="q-pa-sm" role="status">
      Unable to load asset details.
    </div>
    <template v-else-if="visibleTabs.length">
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="left"
        narrow-indicator
        no-caps
      >
        <q-tab
          v-for="section in visibleTabs"
          :key="section.name"
          :name="section.name"
          :label="`${section.label} (${section.count})`"
        />
      </q-tabs>
      <q-separator />
      <q-tab-panels v-model="tab" class="col asset-panels" :animated="false">
        <q-tab-panel
          v-for="section in visibleTabs"
          :key="section.name"
          :name="section.name"
          class="q-pa-sm"
        >
          <WmiDetail v-if="section.count" :groups="section.groups" />
          <div v-else>No asset details reported for this category.</div>
        </q-tab-panel>
      </q-tab-panels>
    </template>
    <div v-else class="q-pa-sm" role="status">No matching asset details.</div>
  </div>
</template>

<script setup>
import { computed, ref, shallowRef, watch } from "vue";
import { useStore } from "vuex";
import axios from "axios";
import { systemInfo } from "@/utils/windowsSystemInfo";
import { fetchAgent } from "@/api/agents";
import WmiDetail from "@/components/agents/WmiDetail.vue";
import {
  indexAssetDetails,
  searchAssetDetails,
} from "@/utils/assetDetailsSearch";

const store = useStore();
const selectedAgent = computed(() => store.state.selectedRow);
const isWindows = computed(
  () => store.state.agentPlatform?.toLowerCase() === "windows",
);
const tabHeight = computed(() => store.state.tabHeight);
const loading = ref(false);
const loadFailed = ref(false);
const inventory = shallowRef(indexAssetDetails());
const query = ref("");
const tab = ref("os");
const visibleTabs = computed(() =>
  searchAssetDetails(inventory.value, query.value),
);

watch(
  [selectedAgent, isWindows],
  async ([agent, supported], _, onCleanup) => {
    let active = true;
    onCleanup(() => {
      active = false;
    });

    query.value = "";
    tab.value = "os";
    inventory.value = indexAssetDetails();
    loadFailed.value = false;
    loading.value = Boolean(agent && supported);
    if (!loading.value) return;

    const [details, status] = await Promise.all([
      fetchAgent(agent),
      axios
        .get("agents/" + encodeURIComponent(agent) + "/windows-overview/", {
          skipGlobalErrorNotify: true,
        })
        .then((r) => r.data)
        .catch(() => null),
    ]);
    if (!active) return;
    inventory.value = indexAssetDetails(
      details ? systemInfo(details, status) : undefined,
    );
    loadFailed.value = !details;
    loading.value = false;
  },
  { immediate: true },
);

watch(visibleTabs, (tabs) => {
  if (!tabs.some(({ name }) => name === tab.value)) {
    tab.value = tabs[0]?.name ?? null;
  }
});
</script>

<style scoped>
.asset-search {
  width: min(32rem, calc(100% - 16px));
}

.asset-panels {
  min-height: 0;
}
</style>

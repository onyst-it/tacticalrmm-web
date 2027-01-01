<template>
  <q-page class="agent-page">
    <SummaryTab />
    <q-separator />
    <SubTableTabs
      :style="{ height: `${tabHeight + 38}px` }"
      :activeTabs="[
        'checks',
        'tasks',
        'patches',
        'software',
        'history',
        'notes',
        'assets',
        'audit',
      ]"
    />
  </q-page>
</template>

<script>
// composition imports
import { computed, defineComponent, watch } from "vue";
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import { useQuasar } from "quasar";

// ui imports
import SummaryTab from "@/components/agents/SummaryTab.vue";
import SubTableTabs from "@/components/SubTableTabs.vue";

export default defineComponent({
  name: "AgentView",
  components: {
    SummaryTab,
    SubTableTabs,
  },
  provide() {
    return {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      refreshDashboard: () => {}, // noop
    };
  },
  setup() {
    const store = useStore();
    const route = useRoute();
    const $q = useQuasar();

    const tabHeight = computed(() =>
      $q.screen.width <= 1100 || $q.screen.height < 540
        ? Math.max(180, $q.screen.height - 150)
        : $q.screen.height - 309 - 50 - 36,
    );

    store.commit("setActiveRow", route.params.agent_id);
    watch(tabHeight, (height) => store.commit("setCompactTabHeight", height), {
      immediate: true,
    });

    // watch for route change
    watch(
      () => route.params.agent_id,
      () => {
        store.commit("setActiveRow", route.params.agent_id);
      },
    );

    return {
      tabHeight,
    };
  },
});
</script>

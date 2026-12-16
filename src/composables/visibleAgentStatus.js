import axios from "axios";
import { onMounted, onUnmounted, ref } from "vue";
import { useStore } from "vuex";

export function useVisibleAgentStatus(props) {
  const assetGrid = ref(null);
  const sampleFilteredAgents = ref(false);
  const store = useStore();
  let range = { from: 0, to: 29 };
  let nextFilteredAgent = 0;
  let inFlight;
  let timer;

  async function poll() {
    if (inFlight || document.hidden || !assetGrid.value) return;
    const sorted = assetGrid.value.filteredSortedRows ?? props.agents ?? [];
    const limit = 100;
    const start = Math.max(0, Math.min(range.from, sorted.length - 1));
    const ids = sorted
      .slice(start, Math.min(start + limit, range.to + 1))
      .map((agent) => agent.agent_id);

    // A live filter must also watch excluded agents so they can rejoin the table.
    if (sampleFilteredAgents.value && ids.length < limit) {
      const visibleIds = new Set(sorted.map((agent) => agent.agent_id));
      const excluded = (props.agents ?? []).filter(
        (agent) => !visibleIds.has(agent.agent_id),
      );
      if (excluded.length) {
        const count = Math.min(limit - ids.length, excluded.length);
        for (let offset = 0; offset < count; offset++) {
          ids.push(
            excluded[(nextFilteredAgent + offset) % excluded.length].agent_id,
          );
        }
        nextFilteredAgent = (nextFilteredAgent + count) % excluded.length;
      }
    }
    if (!ids.length) return;

    const controller = new AbortController();
    inFlight = controller;
    try {
      const { data } = await axios.post(
        "/agents/live-status/",
        { agent_ids: ids },
        {
          adapter: "fetch",
          signal: controller.signal,
          timeout: 3500,
          skipGlobalErrorNotify: true,
        },
      );
      if (!controller.signal.aborted && Array.isArray(data)) {
        store.commit("mergeAgentTelemetry", data);
      }
    } catch {
      // Keep the most recent state during a dropped request.
    } finally {
      if (inFlight === controller) inFlight = undefined;
    }
  }

  function setVisibleRange({ from, to }) {
    range = { from, to };
  }

  onMounted(() => {
    poll();
    timer = window.setInterval(poll, 4000);
    document.addEventListener("visibilitychange", poll);
  });
  onUnmounted(() => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", poll);
    inFlight?.abort();
  });

  return { assetGrid, sampleFilteredAgents, setVisibleRange };
}

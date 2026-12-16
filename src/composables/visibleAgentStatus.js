import axios from "axios";
import { onMounted, onUnmounted, ref } from "vue";
import { useStore } from "vuex";

export function useVisibleAgentStatus(props) {
  const assetGrid = ref(null);
  const store = useStore();
  let range = { from: 0, to: 29 };
  let inFlight;
  let timer;

  async function poll() {
    if (inFlight || document.hidden || !assetGrid.value) return;
    const sorted = assetGrid.value.filteredSortedRows ?? props.agents ?? [];
    const ids = sorted
      .slice(Math.max(0, range.from), range.to + 1)
      .slice(0, 100)
      .map((agent) => agent.agent_id);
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

  return { assetGrid, setVisibleRange };
}

<template>
  <section class="q-pa-sm q-mt-md">
    <div class="row items-center justify-between">
      <h3 class="text-subtitle1 text-weight-bold q-my-none">Recent Activity</h3>
      <div class="row items-center">
        <q-btn
          flat
          dense
          round
          icon="refresh"
          aria-label="Refresh activity"
          @click="reload"
        />
        <q-btn
          flat
          no-caps
          label="View Full Activity"
          @click="expanded = true"
        />
      </div>
    </div>
    <q-linear-progress v-if="loading && !events.length" indeterminate />
    <q-list dense separator>
      <q-item v-for="event in events.slice(0, 8)" :key="event.id">
        <q-item-section>
          <q-item-label>{{ describe(event) }}</q-item-label>
          <q-item-label v-if="event.kind === 'disk'" caption>{{
            event.message
          }}</q-item-label>
        </q-item-section>
        <q-item-section side>{{ dateLabel(event) }}</q-item-section>
      </q-item>
      <q-item v-if="!loading && !events.length"
        >No recent activity recorded</q-item
      >
    </q-list>
    <div v-if="historyError || errorsLabel" class="text-caption q-mt-sm">
      {{ historyError }} {{ errorsLabel }}
    </div>

    <q-dialog v-model="expanded">
      <q-card style="width: 880px; max-width: 95vw">
        <q-card-section class="row items-center">
          <div class="text-h6">Full Activity</div>
          <q-space />
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close activity"
            v-close-popup
          />
        </q-card-section>
        <q-separator />
        <q-card-section class="scroll" style="max-height: 62vh">
          <q-select
            v-model="filter"
            :options="categories"
            emit-value
            map-options
            dense
            outlined
            label="Activity type"
            class="q-mb-md"
          />
          <q-list dense separator>
            <q-item v-for="event in filteredEvents" :key="event.id">
              <q-item-section>
                <q-item-label>{{ describe(event) }}</q-item-label>
                <q-item-label v-if="event.message" caption>{{
                  event.message
                }}</q-item-label>
              </q-item-section>
              <q-item-section side>{{ dateLabel(event) }}</q-item-section>
            </q-item>
            <q-item v-if="!loading && !filteredEvents.length"
              >No matching activity recorded</q-item
            >
          </q-list>
          <div v-if="historyError || errorsLabel" class="text-caption q-mt-sm">
            {{ historyError }} {{ errorsLabel }}
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn
            v-if="
              cursor && ['all', 'installed', 'uninstalled'].includes(filter)
            "
            no-caps
            flat
            label="Load older activity"
            :loading="loading"
            @click="loadHistory(cursor)"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </section>
</template>

<script setup>
import axios from "axios";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

const props = defineProps({
  agentId: { type: String, required: true },
  platform: String,
});
const expanded = ref(false);
const history = ref([]);
const observations = ref([]);
const errors = ref([]);
const errorState = ref("");
const historyError = ref("");
const loading = ref(false);
const cursor = ref(null);
const filter = ref("all");
const categories = [
  { label: "All activity", value: "all" },
  { label: "Software installed", value: "installed" },
  { label: "Software uninstalled", value: "uninstalled" },
  { label: "Endpoint errors", value: "error" },
  { label: "Disk space alerts", value: "disk" },
  { label: "Windows updates", value: "update" },
];

const events = computed(() =>
  [...history.value, ...observations.value, ...errors.value].sort(
    (a, b) =>
      (Date.parse(b.occurred_at) || 0) - (Date.parse(a.occurred_at) || 0),
  ),
);
const filteredEvents = computed(() =>
  filter.value === "all"
    ? events.value
    : events.value.filter((event) => event.kind === filter.value),
);
const errorsLabel = computed(
  () =>
    ({
      ready: "Windows Application and System errors for the last 24 hours.",
      offline: "Windows logs are available when the endpoint reconnects.",
      partial: "One Windows event log could not be reached.",
      unavailable: "Windows event logs are currently unavailable.",
      collecting: "Windows event logs are being collected.",
      loading: "Loading Windows event logs.",
    })[errorState.value] ?? "",
);

let historyRequest;
let errorRequest;
let refreshTimer;

function describe(event) {
  if (event.kind === "error") {
    return event.version
      ? event.title + " (event " + event.version + ")"
      : event.title;
  }
  if (event.kind === "disk")
    return event.resolved ? "Disk space alert (resolved)" : event.title;
  const verb = event.kind === "uninstalled" ? "Uninstalled" : "Installed";
  return [verb, event.title, event.version].filter(Boolean).join(" ");
}

function dateLabel(event) {
  return event.occurred_at
    ? new Date(event.occurred_at).toLocaleString()
    : event.reported_time || "";
}

async function loadHistory(next = null) {
  historyRequest?.abort();
  const request = new AbortController();
  historyRequest = request;
  loading.value = true;
  historyError.value = "";
  try {
    const { data } = await axios.get(
      "/agents/" + encodeURIComponent(props.agentId) + "/activity/",
      {
        params: next ? { cursor: next } : {},
        adapter: "fetch",
        signal: request.signal,
        skipGlobalErrorNotify: true,
      },
    );
    if (request.signal.aborted) return;
    const rows = Array.isArray(data.results) ? data.results : [];
    history.value = next ? [...history.value, ...rows] : rows;
    if (!next) observations.value = data.observations ?? [];
    cursor.value = data.next
      ? new URL(data.next, window.location.origin).searchParams.get("cursor")
      : null;
  } catch {
    if (!request.signal.aborted)
      historyError.value = "Software activity is currently unavailable.";
  } finally {
    if (historyRequest === request) loading.value = false;
  }
}

async function loadErrors() {
  errorRequest?.abort();
  if (props.platform !== "windows") return;
  const request = new AbortController();
  errorRequest = request;
  if (!errors.value.length) errorState.value = "loading";
  try {
    const { data } = await axios.get(
      "/agents/" + encodeURIComponent(props.agentId) + "/asset-errors/",
      {
        adapter: "fetch",
        signal: request.signal,
        timeout: 22000,
        skipGlobalErrorNotify: true,
      },
    );
    if (request.signal.aborted) return;
    if (data.state !== "collecting") errors.value = data.events ?? [];
    errorState.value = data.state;
  } catch (error) {
    if (!request.signal.aborted) {
      errorState.value =
        error.response?.status === 403 ? "restricted" : "unavailable";
    }
  }
}

function reload() {
  loadHistory();
  loadErrors();
}

watch(
  () => [props.agentId, props.platform],
  () => {
    expanded.value = false;
    history.value = [];
    observations.value = [];
    errors.value = [];
    cursor.value = null;
    errorState.value = "";
    filter.value = "all";
    reload();
  },
  { immediate: true },
);

onMounted(() => {
  refreshTimer = window.setInterval(() => {
    if (!document.hidden && !expanded.value) reload();
  }, 120000);
});
onUnmounted(() => {
  window.clearInterval(refreshTimer);
  historyRequest?.abort();
  errorRequest?.abort();
});
</script>

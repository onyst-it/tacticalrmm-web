<template>
  <q-btn-dropdown
    outline
    no-caps
    dense
    class="self-center q-mr-sm q-mb-xs q-px-sm"
    :label="
      selected.length ? `Bulk Actions (${selected.length})` : 'Bulk Actions'
    "
    :disable="!selected.length"
  >
    <q-list dense>
      <q-item
        v-for="action in actions"
        :key="action.key"
        clickable
        v-close-popup
        @click="open(action.key)"
      >
        <q-item-section>{{ action.label }}</q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>

  <q-dialog v-model="showEdit" :persistent="busy">
    <q-card style="width: 480px; max-width: 90vw">
      <q-card-section class="text-h6">{{ activeAction?.label }}</q-card-section>
      <q-card-section v-if="result">
        <p class="q-mb-sm" role="status">{{ result.summary }}</p>
        <ul
          v-if="result.failures.length"
          class="scroll"
          style="max-height: 40vh"
        >
          <li v-for="failure in result.failures" :key="failure.id">
            {{ failure.hostname }} — {{ failure.message }}
          </li>
        </ul>
      </q-card-section>
      <q-card-section v-else>
        <p>{{ targets.length }} assets selected</p>
        <template v-if="mode === 'move'">
          <q-select
            v-model="client"
            :options="clients"
            option-label="name"
            label="Destination client"
            outlined
            dense
            :loading="loadingClients"
            :disable="busy"
            @update:model-value="site = null"
          />
          <q-select
            v-model="site"
            :options="client?.sites ?? []"
            option-label="name"
            label="Destination site"
            outlined
            dense
            class="q-mt-sm"
            :disable="!client || busy"
          />
        </template>
        <template v-if="mode === 'alerts'">
          <q-select
            v-for="field in alertFields"
            :key="field.key"
            v-model="alerts[field.key]"
            :options="alertOptions"
            :label="field.label"
            :disable="busy"
            emit-value
            map-options
            outlined
            dense
            class="q-mb-sm"
          />
          <p class="q-mb-none text-caption">
            Assigned alert templates can override these overdue alert settings.
          </p>
        </template>
        <p v-if="mode === 'reboot'" class="q-mb-none">
          Reachable assets will be asked to reboot immediately.
        </p>
        <template v-if="mode === 'remove'">
          <p>
            This uses the standard agent uninstall action and removes the
            selected TRMM records and their linked MeshCentral nodes.
          </p>
          <q-input
            v-model="confirmation"
            :label="`Type ${removeConfirmation} to confirm`"
            :disable="busy"
            outlined
            dense
          />
        </template>
        <p v-if="error" class="text-negative q-mt-sm q-mb-none" role="alert">
          {{ error }}
        </p>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn
          flat
          :label="result ? 'Close' : 'Cancel'"
          :disable="busy"
          v-close-popup
        />
        <q-btn
          v-if="!result"
          :label="activeAction?.submit ?? 'Apply'"
          :color="mode === 'remove' ? 'negative' : 'primary'"
          :disable="!canSubmit"
          :loading="busy"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog
    v-model="showUpdate"
    maximized
    transition-show="slide-up"
    transition-hide="slide-down"
  >
    <UpdateAgents
      :initial-agent-ids="targets.map(({ agent_id }) => agent_id)"
      @close="showUpdate = false"
    />
  </q-dialog>
</template>

<script>
import BulkAction from "@/components/modals/agents/BulkAction.vue";
import UpdateAgents from "@/components/modals/agents/UpdateAgents.vue";

const actions = [
  { key: "move", label: "Move to Client / Site", submit: "Move Assets" },
  {
    key: "alerts",
    label: "Edit Overdue Alerting",
    submit: "Save Alert Settings",
  },
  { key: "command", label: "Send Command" },
  { key: "script", label: "Run Script" },
  { key: "patch", label: "Manage Windows Patches" },
  { key: "update", label: "Update Agent" },
  { key: "reboot", label: "Reboot", submit: "Reboot Assets" },
  {
    key: "remove",
    label: "Uninstall and Remove",
    submit: "Uninstall and Remove",
  },
];
const alertFields = [
  { key: "overdue_text_alert", label: "SMS alert" },
  { key: "overdue_email_alert", label: "Email alert" },
  { key: "overdue_dashboard_alert", label: "Dashboard alert" },
];
const alertOptions = [
  { label: "Keep current", value: "keep" },
  { label: "Enable", value: true },
  { label: "Disable", value: false },
];
const quietErrors = { skipGlobalErrorNotify: true };

function errorMessage(error, fallback) {
  const data = error.response?.data;
  return (
    [data?.detail, data?.message, data].find(
      (value) => typeof value === "string" && !value.trim().startsWith("<"),
    ) ?? fallback
  );
}

export default {
  name: "BulkAssetActions",
  components: { UpdateAgents },
  data() {
    return {
      actions,
      alertFields,
      alertOptions,
      mode: null,
      targets: [],
      showEdit: false,
      showUpdate: false,
      busy: false,
      loadingClients: false,
      clients: [],
      client: null,
      site: null,
      alerts: {},
      confirmation: "",
      error: "",
      result: null,
    };
  },
  computed: {
    selected() {
      const ids = new Set(this.$store.state.bulkAgentIds);
      return this.$store.state.agents.filter(({ agent_id }) =>
        ids.has(agent_id),
      );
    },
    activeAction() {
      return actions.find(({ key }) => key === this.mode);
    },
    alertChanges() {
      return Object.fromEntries(
        Object.entries(this.alerts).filter(
          ([, value]) => typeof value === "boolean",
        ),
      );
    },
    removeConfirmation() {
      return `REMOVE ${this.targets.length}`;
    },
    canSubmit() {
      if (!this.targets.length || this.busy) return false;
      if (this.mode === "move") return !!this.site;
      if (this.mode === "alerts")
        return Object.keys(this.alertChanges).length > 0;
      if (this.mode === "remove")
        return this.confirmation.trim() === this.removeConfirmation;
      return this.mode === "reboot";
    },
  },
  methods: {
    async open(mode) {
      if (!this.selected.length) return;
      this.targets = this.selected.map(({ agent_id, hostname, plat }) => ({
        agent_id,
        hostname,
        plat,
      }));
      if (["command", "script", "patch"].includes(mode)) {
        const platforms = [...new Set(this.targets.map(({ plat }) => plat))];
        this.$q.dialog({
          component: BulkAction,
          componentProps: {
            mode,
            initialAgentIds: this.targets.map(({ agent_id }) => agent_id),
            initialPlatform: platforms.length === 1 ? platforms[0] : undefined,
          },
        });
        return;
      }
      if (mode === "update") {
        this.showUpdate = true;
        return;
      }
      this.mode = mode;
      this.client = null;
      this.site = null;
      this.alerts = Object.fromEntries(
        alertFields.map(({ key }) => [key, "keep"]),
      );
      this.confirmation = "";
      this.error = "";
      this.result = null;
      this.showEdit = true;
      if (mode !== "move") return;

      this.clients = [];
      this.loadingClients = true;
      try {
        const { data } = await this.$axios.get("/clients/", quietErrors);
        this.clients = data.filter(({ sites }) => sites.length);
      } catch (error) {
        this.error = errorMessage(error, "Could not load destination clients.");
      } finally {
        this.loadingClients = false;
      }
    },
    async submit() {
      if (!this.canSubmit) return;
      this.busy = true;
      this.error = "";
      try {
        if (["move", "alerts"].includes(this.mode)) {
          const { data } = await this.$axios.patch(
            "/agents/assets/bulk-edit/",
            {
              agent_ids: this.targets.map(({ agent_id }) => agent_id),
              ...(this.mode === "move"
                ? { site: this.site.id }
                : this.alertChanges),
            },
            quietErrors,
          );
          this.result = {
            summary: `${data.updated} of ${this.targets.length} assets updated.`,
            failures: [],
          };
        } else {
          await this.applyEndpointAction();
        }
        this.$store.dispatch("refreshDashboard");
      } catch (error) {
        this.error = errorMessage(
          error,
          "The selected assets could not be updated.",
        );
      } finally {
        this.busy = false;
      }
    },
    async applyEndpointAction() {
      const failures = [];
      // The uninstall endpoint reloads the agent broker. Keep requests sequential.
      for (const { agent_id, hostname } of this.targets) {
        const url = `/agents/${encodeURIComponent(agent_id)}/`;
        try {
          if (this.mode === "reboot") {
            await this.$axios.post(`${url}reboot/`, {}, quietErrors);
          } else {
            await this.$axios.delete(url, quietErrors);
          }
        } catch (error) {
          failures.push({
            id: agent_id,
            hostname,
            message: errorMessage(error, "The action could not be completed."),
          });
        }
      }
      this.result = {
        summary: `${this.targets.length - failures.length} of ${this.targets.length} requests accepted.`,
        failures,
      };
    },
  },
};
</script>

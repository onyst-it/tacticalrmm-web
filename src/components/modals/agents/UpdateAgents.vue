<template>
  <q-card>
    <q-bar>
      Update Agents
      <q-space />
      <q-btn dense flat icon="close" v-close-popup>
        <q-tooltip class="bg-white text-primary">Close</q-tooltip>
      </q-btn>
    </q-bar>

    <q-separator />

    <q-banner class="bg-primary">
      <template v-slot:avatar>
        <q-icon name="info" />
      </template>
      If agent auto update is enabled in Global Settings, agents will
      automatically self update at 35 min past the hour, every hour. Use this
      tool to manually trigger an agent update cycle.
    </q-banner>

    <q-card-section>
      Select Version
      <q-select
        square
        disable
        dense
        options-dense
        outlined
        v-model="version"
        :options="versions"
      />
    </q-card-section>

    <q-card-section v-show="version !== null">
      Select Agent
      <br />
      <q-separator />

      <q-input
        v-model="search"
        dense
        outlined
        clearable
        debounce="100"
        placeholder="Search"
        class="q-my-sm"
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-checkbox
        v-model="selectAll"
        label="Select All"
        @update:model-value="selectAllAction"
      />

      <q-btn
        v-show="group.length !== 0"
        label="Update"
        color="primary"
        @click="update"
        class="q-ml-xl"
      />

      <q-separator />

      <p v-if="initialAgentIds && !agents.length" class="q-mt-md">
        None of the selected assets are eligible for the current agent release.
      </p>
      <q-option-group
        v-model="group"
        :options="agentOptions"
        color="green"
        type="checkbox"
        style="max-height: 60vh; max-width: 40vw"
        class="scroll"
      />
    </q-card-section>
  </q-card>
</template>

<script>
import mixins from "@/mixins/mixins";

export default {
  name: "UpdateAgents",
  emits: ["close"],
  mixins: [mixins],
  props: {
    initialAgentIds: Array,
  },

  data() {
    return {
      versions: [],
      version: null,
      agents: [],
      group: [],
      selectAll: false,
      search: "",
    };
  },

  methods: {
    selectAllAction() {
      this.selectAll ? (this.group = this.filteredAgentIds) : (this.group = []);
    },

    getVersions() {
      this.$q.loading.show();
      this.$axios
        .get("/agents/versions/")
        .then((r) => {
          this.versions = r.data.versions;
          this.version = r.data.versions[0] ?? null;
          const eligible = r.data.eligible_agent_ids;
          const eligibleIds = Array.isArray(eligible)
            ? new Set(eligible)
            : null;
          const selectedIds = this.initialAgentIds
            ? new Set(this.initialAgentIds)
            : null;
          this.agents = r.data.agents.filter(
            ({ agent_id }) =>
              (!eligibleIds || eligibleIds.has(agent_id)) &&
              (!selectedIds || selectedIds.has(agent_id)),
          );
          if (selectedIds) {
            this.group = this.agents.map(({ agent_id }) => agent_id);
            this.selectAll = this.group.length > 0;
          }
          this.$q.loading.hide();
        })
        .catch(() => {
          this.$q.loading.hide();
        });
    },

    update() {
      const data = { agent_ids: this.group };
      this.$axios.post("/agents/update/", data).then(() => {
        this.$emit("close");
        this.notifySuccess("Agents will now be updated");
      });
    },
  },

  computed: {
    agentIds() {
      return this.agents.map((k) => k.agent_id);
    },

    filteredAgents() {
      const term = this.search?.toLowerCase().trim();

      if (!term) {
        return this.agents;
      }

      return this.agents.filter((agent) => {
        const searchableText = [
          agent.hostname,
          agent.client,
          agent.site,
          agent.agent_id,
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(term);
      });
    },

    filteredAgentIds() {
      return this.filteredAgents.map((agent) => agent.agent_id);
    },

    agentOptions() {
      return this.filteredAgents
        .map((agent) => ({
          label: `${agent.hostname} (${agent.client} > ${agent.site})`,
          value: agent.agent_id,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
    },
  },

  mounted() {
    this.getVersions();
  },
};
</script>

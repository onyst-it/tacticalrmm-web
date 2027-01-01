<template>
  <div class="q-pa-none fleet-results">
    <div v-if="compact" class="fleet-list-actions row items-center no-wrap">
      <q-checkbox
        v-if="cards"
        dense
        aria-label="Select all matching assets"
        :model-value="bulkHeaderValue"
        :disable="!bulkRows.length"
        @update:model-value="toggleMatchingAssets"
      />
      <span class="text-caption"
        >{{ bulkRows.length }}
        {{ bulkRows.length === 1 ? "asset" : "assets" }}</span
      >
      <q-space />
      <q-btn v-if="cards" flat dense no-caps icon="sort" label="Sort">
        <q-menu auto-close>
          <q-list>
            <q-item
              v-for="col in compactSortColumns"
              :key="col.name"
              clickable
              :active="pagination.sortBy === col.name"
              @click="assetGrid.sort(col.name)"
            >
              <q-item-section>{{ col.label || col.name }}</q-item-section>
              <q-icon
                v-if="pagination.sortBy === col.name"
                :name="
                  pagination.descending ? 'arrow_downward' : 'arrow_upward'
                "
              />
            </q-item>
          </q-list>
        </q-menu>
      </q-btn>
      <q-btn
        flat
        dense
        no-caps
        :icon="cards ? 'view_column' : 'view_list'"
        :label="cards ? 'Columns' : 'List'"
        @click="showColumns = !showColumns"
      />
    </div>
    <q-table
      dense
      :table-class="{
        'table-bgcolor': !$q.dark.isActive,
        'table-bgcolor-dark': $q.dark.isActive,
      }"
      class="agents-tbl-sticky"
      :class="{ 'fleet-card-list': cards }"
      :hide-header="cards"
      :virtual-scroll-item-size="cards ? 105 : 30"
      :table-style="{ 'max-height': tableHeight }"
      ref="assetGrid"
      :rows="agents"
      :filter="tableFilter"
      :no-results-label="'No agents match the current filters'"
      :filter-method="filterTable"
      :columns="columns"
      :visible-columns="visibleColumns"
      row-key="agent_id"
      selection="multiple"
      v-model:selected="bulkCheckedRows"
      binary-state-sort
      virtual-scroll
      @virtual-scroll="setVisibleRange"
      v-model:pagination="pagination"
      :rows-per-page-options="[0]"
      no-data-label="No Agents"
      :loading="agentTableLoading"
    >
      <template v-if="Object.keys(columnFilters).length" v-slot:top>
        <span v-if="selectedMatchingRows.length"
          >{{ selectedMatchingRows.length }} selected</span
        >
        <q-space />
        <q-btn
          flat
          dense
          no-caps
          label="Clear column filters"
          @click="columnFilters = {}"
        />
      </template>
      <template v-slot:header-cell="scope">
        <AgentColumnHeader
          :scope="scope"
          :rule="columnFilters[scope.col.name]"
          @change-filter="setColumnFilter(scope.col.name, $event)"
        />
      </template>
      <template v-slot:header-selection>
        <q-checkbox
          dense
          aria-label="Select all matching assets"
          :model-value="bulkHeaderValue"
          :disable="bulkRows.length === 0"
          @update:model-value="toggleMatchingAssets"
        />
      </template>
      <!-- body slots -->
      <template v-slot:body="props">
        <q-tr
          v-if="cards"
          :props="props"
          :class="rowSelectedClass(props.row.agent_id)"
        >
          <q-td colspan="100%" class="fleet-card-cell">
            <div class="fleet-asset">
              <q-checkbox
                v-model="props.selected"
                dense
                :aria-label="'Select ' + props.row.hostname"
              />
              <button
                class="fleet-asset-open"
                type="button"
                @click="openRow(props.row)"
              >
                <span class="fleet-asset-name">
                  <span
                    class="agent-connectivity"
                    :class="{
                      'agent-connectivity--on': props.row.status === 'online',
                    }"
                    :aria-label="connectivityLabel(props.row.status)"
                  >
                    {{ props.row.status === "online" ? "ON" : "OFF" }}
                  </span>
                  <strong>{{ props.row.hostname }}</strong>
                </span>
                <span
                  >{{ props.row.client_name }} · {{ props.row.site_name }}</span
                >
                <span class="fleet-device-meta">
                  <span
                    v-if="props.row.logged_username"
                    :class="{ 'text-italic': props.row.italic }"
                  >
                    {{ props.row.logged_username
                    }}{{
                      props.row.windows_user_context?.admin === true
                        ? " (ADMIN)"
                        : ""
                    }}
                  </span>
                  <span v-if="props.row.tag || props.row.description">{{
                    props.row.tag || props.row.description
                  }}</span>
                </span>
                <span
                  v-if="props.row.operating_system"
                  class="fleet-device-meta"
                  >{{ props.row.operating_system }}</span
                >
              </button>
              <div class="fleet-asset-side">
                <BatteryStatusCell
                  :battery="props.row.battery_status"
                  :make-model="props.row.make_model"
                />
                <LeaseRemaining v-if="props.row.leased" :asset="props.row" />
              </div>
              <q-btn
                flat
                round
                dense
                icon="more_vert"
                :aria-label="'Actions for ' + props.row.hostname"
                @click="agentRowSelected(props.row.agent_id, props.row.plat)"
              >
                <q-menu><AgentActionMenu :agent="props.row" /></q-menu>
              </q-btn>
            </div>
          </q-td>
        </q-tr>
        <q-tr
          v-else
          @contextmenu="agentRowSelected(props.row.agent_id, props.row.plat)"
          :props="props"
          :class="rowSelectedClass(props.row.agent_id)"
          @click="openRow(props.row)"
          @dblclick="
            !compact && rowDoubleClicked(props.row.agent_id, props.row.plat)
          "
        >
          <q-menu context-menu>
            <AgentActionMenu :agent="props.row" />
          </q-menu>
          <q-td auto-width>
            <q-checkbox
              v-model="props.selected"
              dense
              :aria-label="`Select ${props.row.hostname}`"
              @click.stop
              @dblclick.stop
            />
          </q-td>
          <q-td key="agentstatus" :props="props" auto-width>
            <span
              class="agent-connectivity"
              :class="{
                'agent-connectivity--on': props.row.status === 'online',
              }"
              role="img"
              :aria-label="connectivityLabel(props.row.status)"
            >
              {{ props.row.status === "online" ? "ON" : "OFF" }}
              <q-tooltip>{{ connectivityLabel(props.row.status) }}</q-tooltip>
            </span>
          </q-td>

          <q-td key="plat" :props="props">
            <q-icon
              v-if="props.row.plat === 'windows'"
              name="mdi-microsoft-windows"
              size="sm"
              color="primary"
            >
              <q-tooltip>Microsoft Windows</q-tooltip>
            </q-icon>
            <q-icon
              v-else-if="props.row.plat === 'linux'"
              name="mdi-linux"
              size="sm"
              color="primary"
            >
              <q-tooltip>Linux</q-tooltip>
            </q-icon>
            <q-icon
              v-else-if="props.row.plat === 'darwin'"
              name="mdi-apple"
              size="sm"
              color="primary"
            >
              <q-tooltip>macOS</q-tooltip>
            </q-icon>
          </q-td>

          <q-td key="mon-type" :props="props">
            <q-icon
              v-if="props.row.monitoring_type === 'server'"
              name="dns"
              size="sm"
              color="primary"
            >
              <q-tooltip>Server</q-tooltip>
            </q-icon>
            <q-icon v-else name="computer" size="sm" color="primary">
              <q-tooltip>Workstation</q-tooltip>
            </q-icon>
          </q-td>

          <q-td key="checks-status" :props="props">
            <q-icon
              v-if="props.row.maintenance_mode"
              name="construction"
              size="1.2em"
              :color="dash_positive_color"
            >
              <q-tooltip>Maintenance Mode Enabled</q-tooltip>
            </q-icon>
            <q-icon
              v-else-if="props.row.checks.failing > 0"
              name="fas fa-check-double"
              size="1.2em"
              :color="dash_negative_color"
            >
              <q-tooltip>Checks failing</q-tooltip>
            </q-icon>
            <q-icon
              v-else-if="props.row.checks.warning > 0"
              name="fas fa-check-double"
              size="1.2em"
              :color="dash_warning_color"
            >
              <q-tooltip>Checks warning</q-tooltip>
            </q-icon>
            <q-icon
              v-else-if="props.row.checks.info > 0"
              name="fas fa-check-double"
              size="1.2em"
              :color="dash_info_color"
            >
              <q-tooltip>Checks info</q-tooltip>
            </q-icon>
            <q-icon
              v-else
              name="fas fa-check-double"
              size="1.2em"
              :color="dash_positive_color"
            >
              <q-tooltip>Checks passing</q-tooltip>
            </q-icon>
          </q-td>

          <q-td key="client_name" :props="props">{{
            props.row.client_name
          }}</q-td>
          <q-td key="site_name" :props="props">{{ props.row.site_name }}</q-td>
          <q-td key="tag" :props="props">{{
            props.row.tag ?? props.row.description
          }}</q-td>
          <q-td key="hostname" :props="props">{{ props.row.hostname }}</q-td>
          <q-td key="user" :props="props">
            <AgentUserCell :row="props.row" />
          </q-td>
          <q-td :props="props" key="patchespending">
            <q-icon
              v-if="props.row.has_patches_pending"
              name="verified_user"
              size="1.5em"
              color="primary"
            >
              <q-tooltip>Patches Pending</q-tooltip>
            </q-icon>
          </q-td>
          <q-td :props="props" key="pendingactions">
            <q-icon
              v-if="props.row.pending_actions_count > 0"
              @click="showPendingActionsModal(props.row)"
              name="far fa-clock"
              size="1.4em"
              :color="dash_warning_color"
              class="cursor-pointer"
            >
              <q-tooltip
                >Pending Action Count:
                {{ props.row.pending_actions_count }}</q-tooltip
              >
            </q-icon>
          </q-td>
          <!-- needs reboot -->
          <q-td key="needsreboot">
            <q-icon
              v-if="props.row.needs_reboot"
              name="fas fa-power-off"
              color="primary"
            >
              <q-tooltip>Reboot required</q-tooltip>
            </q-icon>
          </q-td>
          <q-td key="battery" :props="props">
            <BatteryStatusCell
              :battery="props.row.battery_status"
              :make-model="props.row.make_model"
            />
          </q-td>
          <q-td key="leased" :props="props">
            <LeaseRemaining v-if="props.row.leased" :asset="props.row" />
          </q-td>
          <q-td key="last_seen" :props="props">{{
            formatDate(props.row.last_seen)
          }}</q-td>
          <q-td key="boot_time" :props="props">{{
            bootTime(props.row.boot_time)
          }}</q-td>
          <q-td key="os_version" :props="props">{{
            props.row.operating_system
          }}</q-td>
        </q-tr>
      </template>
    </q-table>
  </div>
</template>

<script>
import mixins from "@/mixins/mixins";
import { mapState } from "vuex";
import { date } from "quasar";
import EditAgent from "@/components/modals/agents/EditAgent.vue";
import PendingActions from "@/components/logs/PendingActions.vue";
import { compileAgentColumnFilter } from "@/utils/agentColumnFilters";
import AgentUserCell from "@/components/agents/AgentUserCell.vue";
import AgentColumnHeader from "@/components/agents/AgentColumnHeader.vue";
import AgentActionMenu from "@/components/agents/AgentActionMenu.vue";
import BatteryStatusCell from "@/components/agents/BatteryStatusCell.vue";
import LeaseRemaining from "@/components/agents/LeaseRemaining.vue";
import { useVisibleAgentStatus } from "@/composables/visibleAgentStatus";
import { runURLAction } from "@/api/core";
import { runTakeControl, runRemoteBackground } from "@/api/agents";

export default {
  name: "AgentTable",
  components: {
    AgentActionMenu,
    AgentColumnHeader,
    AgentUserCell,
    BatteryStatusCell,
    LeaseRemaining,
  },
  props: ["agents", "columns", "search", "visibleColumns", "compact"],
  emits: ["open-details"],
  setup(props) {
    return useVisibleAgentStatus(props);
  },
  inject: ["refreshDashboard"],
  mixins: [mixins],
  data() {
    return {
      pagination: {
        rowsPerPage: 0,
        sortBy: "hostname",
        descending: false,
      },
      columnFilters: {},
      bulkCheckedRows: [],
      showColumns: false,
    };
  },
  methods: {
    openRow(row) {
      this.agentRowSelected(row.agent_id, row.plat);
      if (this.compact) this.$emit("open-details");
    },
    toggleMatchingAssets() {
      this.bulkCheckedRows =
        this.bulkHeaderValue === true ? [] : [...this.bulkRows];
    },
    setColumnFilter(name, rule) {
      if (rule) this.columnFilters[name] = rule;
      else delete this.columnFilters[name];
    },
    filterTable(rows, { terms, predicates }, cols, cellValue) {
      if (predicates.length) {
        rows = rows.filter((row) =>
          predicates.every((matches) => matches(row)),
        );
      }
      if (!terms) return rows;
      const hiddenFields = [
        "version",
        "operating_system",
        "public_ip",
        "cpu_model",
        "graphics",
        "local_ips",
        "make_model",
        "physical_disks",
        "custom_fields",
        "serial_number",
      ];
      // quasar filter only does visible columns so this is a hack to add hidden columns we want to filter
      // originally I was modifying cols directly but this led to phantom colum so doing it this way now
      // https://github.com/amidaware/tacticalrmm/issues/1264
      const allColumns = [...cols, ...hiddenFields.map((field) => ({ field }))];

      const lowerTerms = terms ? terms.toLowerCase() : "";
      let advancedFilter = false;
      let availability = null;
      let checks = false;
      let patches = false;
      let actions = false;
      let reboot = false;
      let search = "";

      const params = lowerTerms.trim().split(" ");
      // parse search text and set variables
      params.forEach((param) => {
        if (param.includes("is:")) {
          advancedFilter = true;
          let filter = param.split(":")[1];
          if (filter === "patchespending") patches = true;
          if (filter === "actionspending") actions = true;
          else if (filter === "checksfailing") checks = true;
          else if (filter === "rebootneeded") reboot = true;
          else if (
            filter === "online" ||
            filter === "offline" ||
            filter === "expired" ||
            filter === "overdue"
          )
            availability = filter;
        } else {
          search = param + "";
        }
      });

      return rows.filter((row) => {
        if (advancedFilter) {
          if (checks && !row.checks.has_failing_checks) return false;
          if (patches && !row.has_patches_pending) return false;
          if (actions && row.pending_actions_count === 0) return false;
          if (reboot && !row.needs_reboot) return false;
          if (availability === "online" && row.status !== "online")
            return false;
          else if (availability === "offline" && row.status !== "offline")
            return false;
          else if (availability === "overdue" && row.status !== "overdue")
            return false;
          else if (availability === "expired") {
            let now = new Date();
            let last_seen = new Date(row.last_seen);
            let diff = date.getDateDiff(now, last_seen, "days");
            if (diff < 30) return false;
          }
        }

        // Normal text filter
        return allColumns.some((col) => {
          let valObj = cellValue(col, row);
          if (Array.isArray(valObj)) {
            valObj = valObj.map((item) => (item.value ? item.value : item));
          }
          const val = valObj + "";
          const haystack =
            val === "undefined" || val === "null" ? "" : val.toLowerCase();
          return haystack.indexOf(search) !== -1;
        });
      });
    },
    rowDoubleClicked(agent_id, agentPlatform) {
      this.$store.commit("setActiveRow", agent_id);
      this.$q.loading.show();
      // give time for store to change active row
      setTimeout(() => {
        this.$q.loading.hide();
        switch (this.agentDblClickAction) {
          case "editagent":
            this.showEditAgent(agent_id);
            break;
          case "takecontrol":
            runTakeControl(agent_id);
            break;
          case "remotebg":
            runRemoteBackground(agent_id, agentPlatform);
            break;
          case "urlaction":
            runURLAction({ agent_id: agent_id, action: this.agentUrlAction });
            break;
        }
      }, 500);
    },
    showPendingActionsModal(agent) {
      this.$q.dialog({
        component: PendingActions,
        componentProps: {
          agent: agent,
        },
      });
    },
    agentRowSelected(agent_id, agentPlatform) {
      this.$store.commit("setActiveRow", agent_id);
      this.$store.commit("setAgentPlatform", agentPlatform);
    },
    connectivityLabel(status) {
      if (status === "online") return "Online";
      if (status === "overdue") return "Offline (overdue)";
      return "Offline";
    },
    agentClass(status) {
      if (status === "offline") {
        return "agent-offline";
      } else if (status === "overdue") {
        return "agent-overdue";
      } else {
        return "agent-normal";
      }
    },
    rowSelectedClass(agent_id) {
      if (agent_id === this.selectedRow) {
        return this.$q.dark.isActive ? "highlight-dark" : "highlight";
      } else {
        return "";
      }
    },
    showEditAgent(agent_id) {
      this.$q
        .dialog({
          component: EditAgent,
          componentProps: {
            agent_id: agent_id,
          },
        })
        .onOk(() => {
          this.refreshDashboard();
          this.$store.commit("setRefreshSummaryTab", true);
        });
    },
  },
  watch: {
    selectedMatchingRows(rows) {
      if (rows.length !== this.bulkCheckedRows.length)
        this.bulkCheckedRows = rows;
      this.$store.commit(
        "setBulkAgentIds",
        rows.map(({ agent_id }) => agent_id),
      );
    },
    hasLiveFilter: {
      immediate: true,
      handler(active) {
        this.sampleFilteredAgents = active;
      },
    },
  },
  beforeUnmount() {
    this.$store.commit("setBulkAgentIds", []);
  },
  computed: {
    cards() {
      return this.compact && !this.showColumns;
    },
    compactSortColumns() {
      return this.columns.filter(
        (col) =>
          col.sortable && col.label && this.visibleColumns.includes(col.name),
      );
    },
    bulkRows() {
      return this.assetGrid?.filteredSortedRows ?? [];
    },
    selectedMatchingRows() {
      if (!this.bulkCheckedRows.length) return [];
      const matching = new Set(this.bulkRows.map(({ agent_id }) => agent_id));
      return this.bulkCheckedRows.filter(({ agent_id }) =>
        matching.has(agent_id),
      );
    },
    bulkHeaderValue() {
      const selected = this.selectedMatchingRows.length;
      if (!selected) return false;
      return selected === this.bulkRows.length ? true : null;
    },
    tableFilter() {
      const predicates = this.columns
        .filter(({ name }) => this.columnFilters[name])
        .map((column) =>
          compileAgentColumnFilter(column, this.columnFilters[column.name]),
        );
      return this.search || predicates.length
        ? { terms: this.search, predicates }
        : null;
    },
    hasLiveFilter() {
      return (
        ["agentstatus", "battery", "last_seen"].some(
          (name) => this.columnFilters[name],
        ) ||
        /(?:^|\s)is:(?:online|offline|overdue|expired)(?:$|\s)/i.test(
          this.search ?? "",
        )
      );
    },
    ...mapState([
      "tableHeight",
      "dash_info_color",
      "dash_positive_color",
      "dash_negative_color",
      "dash_warning_color",
    ]),
    agentDblClickAction() {
      return this.$store.state.agentDblClickAction;
    },
    agentUrlAction() {
      return this.$store.state.agentUrlAction;
    },
    selectedRow() {
      return this.$store.state.selectedRow;
    },
    agentTableLoading() {
      return this.$store.state.agentTableLoading;
    },
    formatDate() {
      return this.$store.getters.formatDate;
    },
  },
};
</script>

<style scoped>
.agents-tbl-sticky {
  --agent-offline-background: #f7e5eb;
  --agent-offline-color: #7c3b51;
}

.body--dark .agents-tbl-sticky {
  --agent-offline-background: #452d37;
  --agent-offline-color: #edbac9;
}

.agent-connectivity {
  display: inline-grid;
  min-width: 2.65em;
  place-items: center;
  padding: 0.12em 0.38em;
  border-radius: 999px;
  background: var(--agent-offline-background);
  color: var(--agent-offline-color);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1.45;
}

.agent-connectivity--on {
  background: #e5f1ea;
  color: #25583f;
}

.body--dark .agent-connectivity--on {
  background: #283c33;
  color: #b3d9c2;
}
</style>

<template>
  <q-card class="updates" style="width: 1130px; max-width: 96vw">
    <header class="row items-center q-px-lg q-py-md">
      <q-icon
        name="system_update_alt"
        color="primary"
        size="28px"
        class="q-mr-md"
      />
      <div class="col">
        <div class="text-h6">Agent Updates</div>
        <div class="muted" v-if="data">
          {{ data.endpoints.length }} endpoints · {{ current }} at target ·
          {{ pending }} pending
        </div>
      </div>
      <q-badge
        v-if="data"
        :color="data.automatic ? 'teal-8' : 'orange-9'"
        rounded
        class="q-px-sm q-py-xs"
        >{{
          data.automatic ? "Automatic updates on" : "Automatic updates paused"
        }}</q-badge
      >
      <q-btn
        flat
        round
        icon="refresh"
        aria-label="Refresh"
        :loading="busy"
        @click="load"
        class="q-ml-sm"
      />
      <q-btn round flat icon="close" v-close-popup aria-label="Close" />
    </header>
    <q-separator />
    <div v-if="error && !edit" class="q-pa-lg text-negative">{{ error }}</div>
    <q-linear-progress v-if="busy" indeterminate />
    <template v-if="data">
      <q-tabs
        v-model="tab"
        dense
        no-caps
        active-color="primary"
        align="left"
        class="q-px-md"
      >
        <q-tab name="groups" label="Update groups" /><q-tab
          name="devices"
          label="Endpoints"
        /><q-tab name="versions" label="GitHub releases" /><q-tab
          name="history"
          label="History"
        />
      </q-tabs>
      <q-separator />
      <section class="q-pa-lg">
        <template v-if="tab === 'groups'">
          <div class="row items-center q-gutter-sm q-mb-md">
            <div class="col">
              <div class="text-subtitle1 text-weight-medium">
                Group priority
              </div>
              <div class="muted">
                P1 wins first. At equal priority, endpoint rules win over client
                rules, then fleet rules.
              </div>
            </div>
            <q-btn
              outline
              no-caps
              color="primary"
              icon="bolt"
              label="Quick override"
              @click="open(null, 1)"
            />
            <q-btn
              unelevated
              no-caps
              color="primary"
              icon="add"
              label="New group"
              @click="open(null, 2)"
            />
          </div>
          <q-markup-table flat bordered class="grid">
            <thead>
              <tr>
                <th>Priority</th>
                <th>Group</th>
                <th>Scope</th>
                <th>Version</th>
                <th>Effective</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in data.groups" :key="g.id">
                <td>
                  <q-badge
                    :color="
                      ['', 'deep-orange-8', 'indigo-6', 'blue-grey-7'][
                        g.priority
                      ]
                    "
                    >P{{ g.priority }}</q-badge
                  >
                </td>
                <td>
                  <strong>{{ g.name }}</strong>
                  <div class="muted" v-if="g.id === 'all'">
                    Includes new enrollments
                  </div>
                </td>
                <td>{{ scopeLabel(g) }}</td>
                <td>
                  {{
                    g.target === "latest" ? "Latest GitHub release" : g.target
                  }}
                  <div v-if="g.rollback" class="text-warning">
                    Rollback enabled
                  </div>
                </td>
                <td>
                  <q-btn
                    flat
                    no-caps
                    dense
                    color="primary"
                    :label="
                      count(g) + (count(g) === 1 ? ' endpoint' : ' endpoints')
                    "
                    @click="members(g)"
                  />
                </td>
                <td>
                  <q-btn
                    flat
                    no-caps
                    color="primary"
                    label="Edit"
                    @click="open(g)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
          <div class="muted q-mt-md">
            Latest tracks the newest verified release for each OS and
            architecture. TRMM checks updates on reconnect, on a reported
            version change, and when you save a policy. The hourly check at
            minute 35 catches missed events.
          </div>
          <div v-if="!data.automatic" class="q-mt-sm text-warning">
            Check automatic self update in Global Settings → General and the
            server rollout pause.
          </div>
        </template>
        <template v-else-if="tab === 'devices'">
          <div class="row q-gutter-sm items-center q-mb-md">
            <q-input
              class="col"
              dense
              outlined
              clearable
              v-model="search"
              placeholder="Find endpoint, client, version or status"
              ><template #prepend><q-icon name="search" /></template
            ></q-input>
            <q-select
              dense
              outlined
              v-model="scopeFilter"
              label="Effective group"
              :options="[{ id: '', name: 'All groups' }, ...data.groups]"
              option-label="name"
              option-value="id"
              map-options
              emit-value
              style="min-width: 170px"
            />
            <q-btn
              no-caps
              unelevated
              color="primary"
              icon="bolt"
              :label="
                'P1 override' +
                (selected.length ? ' (' + selected.length + ')' : '')
              "
              :disable="!selected.length"
              @click="open(null, 1, selected)"
            />
          </div>
          <q-markup-table flat bordered class="grid rows">
            <thead>
              <tr>
                <th></th>
                <th>Endpoint</th>
                <th>Client</th>
                <th>Installed</th>
                <th>Target</th>
                <th>Effective group</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in rows" :key="a.id">
                <td>
                  <q-checkbox
                    dense
                    v-model="selected"
                    :val="a.id"
                    :aria-label="a.name"
                  />
                </td>
                <td>
                  <strong>{{ a.name }}</strong>
                  <div class="muted">
                    {{ a.online ? "Online" : "Offline" }} · {{ a.platform }}
                  </div>
                </td>
                <td>
                  {{ client(a.client) }}
                  <div class="muted">{{ a.site }}</div>
                </td>
                <td>{{ a.version }}</td>
                <td>{{ a.target || "—" }}</td>
                <td>{{ groupName(a.group) }}</td>
                <td>
                  <span :class="tone(a.status)">{{ a.status }}</span>
                  <div class="muted" v-if="a.pending">
                    Pending {{ a.pending }}
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="7">No matching endpoints</td>
              </tr>
            </tbody>
          </q-markup-table>
        </template>
        <template v-else-if="tab === 'versions'">
          <div class="row items-center q-mb-md">
            <div class="col text-subtitle1">onyst-it / rmmagent</div>
            <q-btn
              no-caps
              flat
              color="primary"
              icon-right="open_in_new"
              label="View releases"
              :href="repo"
              target="_blank"
              rel="noopener"
            />
          </div>
          <q-markup-table flat bordered class="grid">
            <thead>
              <tr>
                <th>Release</th>
                <th>Verified packages</th>
                <th>Installed</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="v in data.releases" :key="v.version">
                <td>
                  <strong>{{ v.version }}</strong>
                </td>
                <td>{{ v.platforms.join(" · ") }}</td>
                <td>
                  {{
                    data.endpoints.filter((a) => a.version === v.version).length
                  }}
                </td>
                <td>
                  <q-btn
                    flat
                    dense
                    no-caps
                    color="primary"
                    label="Open on GitHub"
                    :href="repo + '/tag/v' + v.version"
                    target="_blank"
                    rel="noopener"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
          <p class="muted q-mt-md">
            Only approved stable packages with verified hashes appear here.
            Rollback requires agent 2.12.0.13 or newer and an approved earlier
            runtime.
          </p>
        </template>
        <template v-else>
          <q-list separator
            ><q-item v-for="h in data.history" :key="h.revision"
              ><q-item-section
                >{{ h.change
                }}<q-item-label caption
                  >{{ h.by }} ·
                  {{ new Date(h.at).toLocaleString() }}</q-item-label
                ></q-item-section
              ><q-item-section side
                >{{ h.count }} affected</q-item-section
              ></q-item
            ></q-list
          >
          <div v-if="!data.history.length" class="muted">
            Saved changes will appear here.
          </div>
        </template>
      </section>
    </template>
    <q-dialog :model-value="!!edit" persistent>
      <q-card class="updates" v-if="edit" style="width: 715px; max-width: 94vw">
        <q-card-section class="row items-center"
          ><div class="col text-h6">
            {{
              preview
                ? deleting
                  ? "Review removal"
                  : "Review changes"
                : edit.id === "all"
                  ? "All endpoints"
                  : existing
                    ? "Edit group"
                    : edit.priority === 1
                      ? "Quick override"
                      : "New update group"
            }}
          </div>
          <q-btn flat round icon="close" :disable="busy" @click="cancel"
        /></q-card-section>
        <q-separator />
        <q-card-section v-if="!preview" class="q-gutter-md">
          <q-input
            outlined
            dense
            label="Group name"
            v-model="edit.name"
            :disable="edit.id === 'all'"
            maxlength="72"
          />
          <div class="row q-col-gutter-sm">
            <q-select
              class="col"
              outlined
              dense
              label="Priority"
              :disable="edit.id === 'all'"
              v-model="edit.priority"
              map-options
              emit-value
              :options="levels"
            />
            <q-select
              class="col"
              outlined
              dense
              label="Apply to"
              :disable="edit.id === 'all'"
              v-model="edit.scope"
              map-options
              emit-value
              :options="scopes"
              @update:model-value="
                edit.members = [];
                term = '';
              "
            />
          </div>
          <q-select
            v-if="edit.scope !== 'all'"
            outlined
            dense
            use-input
            use-chips
            multiple
            clearable
            input-debounce="0"
            :label="
              edit.scope === 'clients' ? 'Select clients' : 'Select endpoints'
            "
            v-model="edit.members"
            :options="choices"
            option-label="label"
            option-value="id"
            emit-value
            map-options
            @filter="filterOptions"
            @clear="edit.members = []"
          >
            <template #no-option
              ><q-item
                ><q-item-section>No matches</q-item-section></q-item
              ></template
            >
          </q-select>
          <q-select
            outlined
            dense
            label="Agent version"
            v-model="edit.target"
            :options="targets"
            map-options
            emit-value
            @update:model-value="edit.rollback = false"
          />
          <div class="muted" v-if="edit.target === 'latest'">
            Follows the latest compatible verified GitHub release. An automatic
            selection never downgrades an endpoint.
          </div>
          <div v-else>
            <q-checkbox
              dense
              v-model="edit.rollback"
              label="Roll back newer agents to this version"
            />
            <div class="muted q-mt-sm">
              {{
                edit.rollback
                  ? "Applies to current and future members while this pin is active. The agent verifies the approved package before replacing itself."
                  : "Newer agents stay on their installed version. Older agents can upgrade to this pin."
              }}
            </div>
          </div>
        </q-card-section>
        <q-card-section v-else>
          <div class="text-subtitle1 text-weight-medium">
            {{ edit.name }} · {{ preview.changes.length }} affected
          </div>
          <div v-if="!preview.automatic" class="text-warning">
            Automatic updates are paused. This will save the policy only.
          </div>
          <div v-else class="muted">
            Online changes are queued on save. Offline devices are checked when
            they reconnect. If a second update is needed, TRMM checks again
            after 12 seconds to let the agent finish restarting.
          </div>
          <q-markup-table
            v-if="preview.changes.length"
            class="grid q-mt-md"
            bordered
            flat
            style="max-height: 34vh"
            ><thead>
              <tr>
                <th>Endpoint</th>
                <th>Installed</th>
                <th>Target</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in preview.changes" :key="a.id">
                <td>{{ a.name }}</td>
                <td>{{ a.version }}</td>
                <td>{{ a.target || "Unavailable" }}</td>
                <td :class="tone(a.status)">{{ a.status }}</td>
              </tr>
            </tbody>
          </q-markup-table>
          <q-checkbox
            v-if="rollbackCount"
            class="q-mt-md"
            v-model="confirmed"
            :label="
              'I approve ' +
              rollbackCount +
              ' rollback(s) and the ongoing pin for matching endpoints.'
            "
          />
        </q-card-section>
        <div v-if="error" class="text-negative q-px-md q-pb-sm">
          {{ error }}
        </div>
        <q-separator />
        <q-card-actions class="q-pa-md">
          <q-btn
            flat
            no-caps
            color="negative"
            label="Delete group"
            v-if="existing && edit.id !== 'all' && !preview"
            :disable="busy"
            @click="review(true)"
          />
          <q-space />
          <q-btn
            flat
            no-caps
            :label="preview ? 'Back' : 'Cancel'"
            :disable="busy"
            @click="preview ? back() : cancel()"
          />
          <q-btn
            v-if="preview"
            color="primary"
            unelevated
            no-caps
            :loading="busy"
            :disable="!!rollbackCount && !confirmed"
            :label="deleting ? 'Remove group' : 'Save group'"
            @click="save"
          />
          <q-btn
            v-else
            color="primary"
            unelevated
            no-caps
            :loading="busy"
            :disable="
              !edit.name.trim() ||
              (edit.scope !== 'all' && !edit.members?.length)
            "
            label="Review changes"
            @click="review(false)"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-card>
</template>
<script>
const path = "/agents/assets/update-groups/";
export default {
  name: "AgentUpdates",
  data() {
    return {
      data: null,
      busy: false,
      error: "",
      tab: "groups",
      search: "",
      scopeFilter: "",
      selected: [],
      term: "",
      edit: null,
      existing: false,
      preview: null,
      confirmed: false,
      deleting: false,
      repo: "https://github.com/onyst-it/rmmagent/releases",
      levels: [
        { value: 1, label: "P1 · Highest" },
        { value: 2, label: "P2 · Standard" },
        { value: 3, label: "P3 · Default" },
      ],
      scopes: [
        { value: "endpoints", label: "Endpoints" },
        { value: "clients", label: "Whole clients" },
        { value: "all", label: "All endpoints" },
      ],
    };
  },
  computed: {
    current() {
      return this.data.endpoints.filter((a) => a.status === "Current").length;
    },
    pending() {
      return this.data.endpoints.filter((a) => a.pending).length;
    },
    rows() {
      return this.data.endpoints.filter(
        (a) =>
          (!this.scopeFilter || a.group === this.scopeFilter) &&
          [
            a.name,
            this.client(a.client),
            a.site,
            a.status,
            a.target,
            a.version,
            a.platform,
          ]
            .join(" ")
            .toLowerCase()
            .includes((this.search || "").toLowerCase()),
      );
    },
    targets() {
      return [
        { label: "Latest GitHub release", value: "latest" },
        ...this.data.releases.map((v) => ({
          value: v.version,
          label: v.version + " · " + v.platforms.join(", "),
        })),
      ];
    },
    choices() {
      const devices = this.edit.scope === "endpoints";
      return (devices ? this.data.endpoints : this.data.clients)
        .map((a) => ({
          id: a.id,
          label: devices
            ? a.name + " · " + this.client(a.client) + " / " + a.site
            : a.name,
        }))
        .filter(
          (a) =>
            a.label.toLowerCase().includes(this.term) ||
            this.edit.members?.includes(a.id),
        );
    },
    rollbackCount() {
      return (
        this.preview?.changes.filter((a) => a.status === "Rollback").length || 0
      );
    },
  },
  mounted() {
    this.load();
  },
  methods: {
    async request(fn) {
      this.error = "";
      this.busy = true;
      try {
        await fn();
      } catch (e) {
        const d = e.response?.data;
        this.error =
          d?.detail ||
          d?.[0] ||
          "The request failed. Refresh the policy and try again.";
      } finally {
        this.busy = false;
      }
    },
    load() {
      this.request(async () => {
        this.data = (await this.$axios.get(path)).data;
        this.selected = [];
        this.scopeFilter = "";
      });
    },
    client(id) {
      return this.data.clients.find((c) => c.id === id)?.name || "—";
    },
    groupName(id) {
      const g = this.data.groups.find((g) => g.id === id);
      return g ? "P" + g.priority + " · " + g.name : "—";
    },
    tone(status) {
      return status === "Current"
        ? "text-teal-6"
        : status === "Upgrade"
          ? "text-primary"
          : status === "Rollback"
            ? "text-negative"
            : "text-orange-7";
    },
    count(g) {
      return this.data.endpoints.filter((a) => a.group === g.id).length;
    },
    scopeLabel(g) {
      return g.scope === "all"
        ? "Entire fleet"
        : g.members.length +
            " " +
            (g.members.length === 1 ? g.scope.slice(0, -1) : g.scope);
    },
    members(g) {
      this.scopeFilter = g.id;
      this.tab = "devices";
      this.search = "";
      this.selected = [];
    },
    filterOptions(val, update) {
      update(() => {
        this.term = val.toLowerCase();
      });
    },
    open(group, level, ids = []) {
      this.back();
      this.term = "";
      this.existing = !!group;
      this.edit = group
        ? { ...group, members: [...group.members] }
        : {
            id: crypto.randomUUID().replaceAll("-", ""),
            name: ids.length
              ? "Override · " +
                this.data.endpoints.find((a) => a.id === ids[0]).name +
                (ids.length > 1 ? " +" + (ids.length - 1) : "")
              : "",
            scope: level === 1 ? "endpoints" : "clients",
            priority: level,
            members: [...ids],
            target: "latest",
            rollback: false,
          };
    },
    back() {
      this.preview = null;
      this.confirmed = false;
      this.error = "";
    },
    cancel() {
      this.back();
      this.edit = null;
    },
    body(action) {
      return {
        action,
        revision: this.data.revision,
        group: this.edit,
        delete: this.deleting,
        preview: this.preview?.preview,
        approveRollback: this.confirmed,
      };
    },
    review(remove) {
      this.deleting = remove;
      this.request(async () => {
        this.preview = (
          await this.$axios.post(path, this.body("preview"))
        ).data;
      });
    },
    save() {
      this.request(async () => {
        this.data = (await this.$axios.post(path, this.body("apply"))).data;
        this.cancel();
        this.scopeFilter = "";
        this.selected = [];
        this.tab = "groups";
        this.$q.notify({ type: "positive", message: "Update policy saved" });
      });
    },
  },
};
</script>
<style scoped>
.updates {
  font-size: 14px;
}
.updates section {
  max-height: 69vh;
  overflow: auto;
}
.muted {
  font-size: 12px;
  opacity: 0.76;
  line-height: 1.5;
}
.grid th,
.grid td {
  text-align: left;
}
.grid th {
  font-weight: 600;
  font-size: 12px;
}
.grid td {
  font-size: 13px;
  padding: 10px 14px;
}
.rows {
  max-height: 52vh;
}
.rows thead th {
  position: sticky;
  top: 0;
  background: #f4f6fa;
  z-index: 1;
}
.body--dark .rows thead th {
  background: #24262a;
}
</style>

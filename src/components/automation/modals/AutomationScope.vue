<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card class="q-dialog-plugin" style="width: 940px; max-width: 94vw">
      <q-bar
        ><q-icon :name="queue ? 'schedule_send' : 'workspaces'" />{{
          queue ? "My script queue" : "Automation groups"
        }}<q-space /><q-btn
          flat
          round
          dense
          icon="refresh"
          @click="load" /><q-btn flat dense icon="close" v-close-popup
      /></q-bar>
      <q-card-section v-if="queue">
        <div class="row items-center q-gutter-sm">
          <q-checkbox
            v-model="waiting"
            label="Waiting only"
            @update:model-value="load"
          /><span class="text-caption"
            >Latest 500 jobs · Execution output appears in endpoint
            History</span
          >
        </div>
        <q-markup-table flat dense separator="horizontal" wrap-cells>
          <thead>
            <tr>
              <th
                v-for="label in [
                  'Endpoint',
                  'Script',
                  'Status',
                  'Retries used',
                  'Expires',
                  '',
                ]"
                :key="label"
                class="text-left"
              >
                {{ label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="job in jobs" :key="job.id">
              <td>{{ job.agent__hostname }}</td>
              <td>{{ job.script__name }}</td>
              <td>{{ job.state }}</td>
              <td>{{ job.attempts }}</td>
              <td>
                {{
                  job.expires ? new Date(job.expires).toLocaleString() : "None"
                }}
              </td>
              <td>
                <q-btn
                  v-if="job.state === 'waiting'"
                  flat
                  dense
                  no-caps
                  color="negative"
                  label="Cancel job"
                  @click="cancel(job)"
                />
              </td>
            </tr>
            <tr v-if="!jobs.length">
              <td colspan="6">No matching jobs.</td>
            </tr>
          </tbody>
        </q-markup-table>
      </q-card-section>
      <q-card-section v-else-if="catalog" class="row q-col-gutter-md">
        <aside class="col-12 col-sm-4">
          <q-btn
            outline
            color="primary"
            no-caps
            icon="add"
            label="New group"
            @click="edit()"
          />
          <q-list class="q-mt-sm" dense separator>
            <q-item
              v-for="group in catalog.groups"
              :key="group.id"
              clickable
              :active="form.id === group.id"
              @click="edit(group)"
            >
              <q-item-section>{{ group.name }}</q-item-section
              ><q-item-section side>{{
                group.enabled ? "Active" : "Off"
              }}</q-item-section>
            </q-item>
          </q-list>
        </aside>
        <div class="col-12 col-sm-8 q-gutter-y-md">
          <div class="row items-center">
            <q-input
              class="col"
              dense
              outlined
              label="Group name"
              v-model="form.name"
            /><q-toggle v-model="form.enabled" label="Enabled" />
          </div>
          <q-select
            dense
            outlined
            v-model="form.policies"
            :options="catalog.policies"
            option-value="id"
            :option-label="(p) => p.name + (p.active ? '' : ' (inactive)')"
            emit-value
            map-options
            use-chips
            multiple
            label="Additional policies · tasks and checks"
          />
          <q-checkbox
            v-model="all"
            label="All eligible endpoints"
            @update:model-value="form.rules = {}"
          />
          <template v-if="!all">
            <div class="text-caption">
              All selected criteria must match. Inheritance blocks and policy
              exclusions still apply.
            </div>
            <div class="criteria">
              <q-select
                dense
                outlined
                clearable
                label="Client"
                v-model="form.rules.client"
                :options="catalog.clients"
                option-label="name"
                option-value="id"
                map-options
                emit-value
                @update:model-value="form.rules.site = null"
              />
              <q-select
                dense
                outlined
                clearable
                label="Site"
                v-model="form.rules.site"
                :options="
                  catalog.sites.filter(
                    (s) =>
                      !form.rules.client || s.client_id === form.rules.client,
                  )
                "
                option-label="name"
                option-value="id"
                map-options
                emit-value
              />
              <q-select
                dense
                outlined
                clearable
                label="Platform"
                v-model="form.rules.platform"
                :options="['windows', 'linux', 'darwin']"
              />
              <q-select
                dense
                outlined
                clearable
                label="Device type"
                v-model="form.rules.role"
                :options="['workstation', 'server']"
              />
              <q-input
                dense
                outlined
                label="Hostname contains"
                v-model="form.rules.hostname"
              />
              <q-input
                dense
                outlined
                label="Tag equals"
                v-model="form.rules.tag"
              />
              <q-input
                dense
                outlined
                label="Operating system contains"
                v-model="form.rules.os"
              />
              <q-select
                dense
                outlined
                clearable
                multiple
                use-chips
                label="Specific endpoints"
                v-model="form.rules.agents"
                :options="catalog.agents"
                option-label="hostname"
                option-value="id"
                emit-value
                map-options
              />
              <q-select
                clearable
                dense
                outlined
                label="Agent custom field"
                v-model="form.rules.field"
                :options="catalog.fields"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                @update:model-value="form.rules.value = ''"
              />
              <q-input
                dense
                outlined
                :disable="!form.rules.field"
                label="Value equals (or true / false)"
                v-model="form.rules.value"
              />
            </div>
          </template>
          <q-banner dense class="bg-grey-8 text-white" v-if="preview"
            >{{ preview.count }} matching endpoints before policy exclusions ·
            {{ preview.sample.join(", ")
            }}{{ preview.count > 30 ? " …" : "" }}</q-banner
          >
          <div class="row q-gutter-sm">
            <q-btn
              v-if="form.id && !form.enabled"
              flat
              no-caps
              color="negative"
              label="Delete"
              @click="remove"
            />
            <q-space /><q-btn
              outline
              no-caps
              label="Preview"
              @click="post(true)"
            /><q-btn
              color="primary"
              no-caps
              label="Save group"
              :disable="form.enabled && !preview"
              @click="post(false)"
            />
          </div>
        </div>
      </q-card-section>
      <q-card-section v-if="error" class="text-warning" role="alert">{{
        error
      }}</q-card-section>
      <q-inner-loading :showing="busy" />
    </q-card>
  </q-dialog>
</template>
<script setup>
import { ref, onMounted, watch } from "vue";
import axios from "axios";
import { useDialogPluginComponent, useQuasar } from "quasar";
defineEmits([...useDialogPluginComponent.emits]);
const { dialogRef, onDialogHide } = useDialogPluginComponent();
const props = defineProps({ queue: Boolean });
const url = props.queue ? "/automation/script-jobs/" : "/automation/groups/";
const q = useQuasar();
const jobs = ref([]),
  catalog = ref(null),
  form = ref({ rules: {} }),
  preview = ref(null),
  waiting = ref(true),
  all = ref(false),
  busy = ref(false),
  error = ref("");
watch(
  [form, all],
  () => {
    preview.value = null;
  },
  { deep: true },
);
function edit(group) {
  form.value = group
    ? JSON.parse(JSON.stringify(group))
    : { name: "", rules: {}, policies: [], enabled: false };
  all.value = !!form.value.rules.all_agents;
  error.value = "";
}
function report(e) {
  error.value =
    e.response?.data?.detail ||
    JSON.stringify(e.response?.data || "Could not make this change.");
}
async function load() {
  busy.value = true;
  error.value = "";
  try {
    const { data } = await axios.get(url, {
      params: { waiting: waiting.value ? 1 : 0 },
    });
    if (props.queue) jobs.value = data;
    else {
      catalog.value = data;
      edit(data.groups.find((item) => item.id === form.value.id));
    }
  } catch (e) {
    report(e);
  } finally {
    busy.value = false;
  }
}
async function post(test) {
  if (!test && form.value.enabled) {
    q.dialog({
      title: "Activate automation?",
      message:
        "Tasks and checks can run on current and future matching endpoints. Preview shows " +
        preview.value.count +
        " candidates.",
      cancel: true,
    }).onOk(() => send(false));
  } else await send(test);
}
async function send(test) {
  busy.value = true;
  error.value = "";
  const rules = all.value
    ? { all_agents: true }
    : Object.fromEntries(
        Object.entries(form.value.rules).filter(
          ([k, v]) => k !== "kind" && v != null && String(v).trim(),
        ),
      );
  try {
    const { data } = await axios.post(url, {
      ...form.value,
      rules,
      preview: test,
    });
    if (test) preview.value = data;
    else {
      form.value = data;
      await load();
    }
  } catch (e) {
    report(e);
  } finally {
    busy.value = false;
  }
}
function cancel(job) {
  q.dialog({
    title: "Cancel queued script?",
    message: job.script__name + " · " + job.agent__hostname,
    cancel: true,
  }).onOk(() => drop({ id: job.id }));
}
function remove() {
  q.dialog({
    title: "Delete disabled group?",
    message: form.value.name,
    cancel: true,
  }).onOk(() => drop({ id: form.value.id, updated: form.value.updated }));
}
async function drop(data) {
  try {
    await axios.delete(url, { data });
    await load();
  } catch (e) {
    report(e);
  }
}
onMounted(load);
</script>
<style scoped>
.criteria {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
}
</style>

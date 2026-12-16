<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card class="q-dialog-plugin" style="width: 760px; max-width: 95vw">
      <q-bar>
        CortenDesk deployment policy
        <q-space />
        <q-btn flat dense icon="close" aria-label="Close" v-close-popup />
      </q-bar>
      <q-form v-if="form" @submit.prevent="save">
        <q-card-section class="q-gutter-y-sm">
          <div class="row items-center justify-between">
            <q-toggle v-model="form.enabled" label="Enforce deployment" />
            <span>Stock RustDesk {{ stockVersion }} · Windows x64</span>
          </div>
          <q-select
            v-model="form.policy_ids"
            :options="policies"
            multiple
            use-chips
            emit-value
            map-options
            outlined
            dense
            label="Apply through automation policies"
            :hint="
              form.policy_ids.length
                ? 'Uses each policy’s assignments and exclusions.'
                : 'Unassigned. No endpoints will receive this deployment.'
            "
          />
          <q-toggle
            v-model="form.use_websocket"
            label="Use secure WebSockets"
          />
          <div class="row q-col-gutter-sm">
            <q-input
              class="col-12 col-sm-6"
              outlined
              dense
              v-model.trim="form.origin"
              label="Console HTTPS origin"
              :rules="[required]"
            />
            <q-input
              class="col-12 col-sm-6"
              outlined
              dense
              v-model.trim="form.client_api_origin"
              label="RustDesk API HTTPS origin"
              :rules="[required]"
            />
            <q-input
              class="col-8 col-sm-4"
              outlined
              dense
              v-model.trim="form.id_host"
              label="ID server FQDN"
              :rules="[required]"
            />
            <q-input
              v-if="!form.use_websocket"
              class="col-4 col-sm-2"
              outlined
              dense
              type="number"
              v-model.number="form.id_port"
              label="ID port"
              :rules="[port]"
            />
            <q-input
              class="col-8 col-sm-4"
              outlined
              dense
              v-model.trim="form.relay_host"
              label="Relay server FQDN"
              :rules="[required]"
            />
            <q-input
              v-if="!form.use_websocket"
              class="col-4 col-sm-2"
              outlined
              dense
              type="number"
              v-model.number="form.relay_port"
              label="Relay port"
              :rules="[port]"
            />
            <q-input
              class="col-12"
              outlined
              dense
              v-model.trim="form.public_key"
              label="RustDesk server public key"
              :rules="[required]"
            />
          </div>
        </q-card-section>
        <q-card-actions class="q-px-md" align="right">
          <q-btn flat no-caps label="Reload" :disable="busy" @click="load" />
          <q-btn
            color="primary"
            no-caps
            type="submit"
            label="Save policy"
            :loading="busy"
          />
        </q-card-actions>
        <q-card-section v-if="reports.length">
          <h3 class="text-subtitle2 q-mt-none q-mb-sm">
            Latest endpoint reports
          </h3>
          <q-markup-table flat dense>
            <thead>
              <tr>
                <th class="text-left">Asset</th>
                <th class="text-left">Status</th>
                <th class="text-left">Reported</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="report in reports" :key="report.agent_id">
                <td>{{ report.agent__hostname }}</td>
                <td>{{ states[report.state] }}</td>
                <td>{{ new Date(report.reported_at).toLocaleString() }}</td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-card-section>
      </q-form>
      <q-card-section v-if="message" role="status">{{
        message
      }}</q-card-section>
      <q-inner-loading :showing="busy && !form" />
    </q-card>
  </q-dialog>
</template>

<script setup>
import axios from "axios";
import { useDialogPluginComponent } from "quasar";
import { onMounted, ref } from "vue";

defineEmits([...useDialogPluginComponent.emits]);
const { dialogRef, onDialogHide } = useDialogPluginComponent();

const url = "/automation/cortendesk/";
const requestConfig = { skipGlobalErrorNotify: true };
const form = ref(null);
const busy = ref(false);
const message = ref("");
const stockVersion = ref("");
const policies = ref([]);
const reports = ref([]);
const states = {
  compliant: "Compliant",
  installer_download_failed: "Installer download or checksum failed",
  installer_failed: "Installer failed",
  restart_required: "Windows restart required",
  client_unverified: "Installed files differ from the approved release",
  configuration_failed: "RustDesk settings could not be applied",
};

function required(value) {
  return Boolean(value) || "Required";
}

function port(value) {
  return (
    (Number.isInteger(value) && value > 0 && value < 65536) ||
    "Enter a port from 1 to 65535"
  );
}

function update(data) {
  const {
    stock_version,
    policy_options,
    reports: nextReports,
    ...nextForm
  } = data;
  form.value = nextForm;
  stockVersion.value = stock_version;
  policies.value = policy_options.map(({ id, name, active }) => ({
    value: id,
    label: active ? name : `${name} (inactive)`,
  }));
  reports.value = nextReports;
}

async function load() {
  busy.value = true;
  message.value = "";
  try {
    update((await axios.get(url, requestConfig)).data);
  } catch (error) {
    message.value =
      error.response?.status === 403
        ? "A TRMM administrator is required to manage CortenDesk deployment."
        : "Could not load the CortenDesk policy.";
  } finally {
    busy.value = false;
  }
}

async function save() {
  busy.value = true;
  message.value = "";
  try {
    update((await axios.put(url, form.value, requestConfig)).data);
    message.value = "CortenDesk policy saved.";
  } catch (error) {
    const data = error.response?.data;
    const errors = data
      ? Object.values(data)
          .flat()
          .filter((value) => typeof value === "string")
      : [];
    message.value = errors.join(" ") || "Could not save the CortenDesk policy.";
  } finally {
    busy.value = false;
  }
}

onMounted(load);
</script>

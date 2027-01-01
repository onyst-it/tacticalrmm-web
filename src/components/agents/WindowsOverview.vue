<template>
  <section class="windows-overview q-mt-md q-pa-md">
    <div class="row items-center q-mb-xs">
      <q-icon name="tune" size="18px" class="q-mr-sm" />
      <span class="text-subtitle2 text-weight-bold">Custom Fields</span>
      <q-space />
      <span class="text-caption">{{
        status.reported
          ? "Last inventory " + date(status.reported)
          : "Awaiting Windows inventory"
      }}</span>
      <q-btn
        flat
        dense
        round
        icon="refresh"
        aria-label="Refresh Windows fields"
        @click="refresh"
      />
    </div>
    <q-separator />
    <div class="fields q-pt-sm">
      <div>
        <div class="field">
          <b>ONYST Local Admin PW</b>
          <div>
            <div class="row items-center">
              <code>{{ password || "••••••••••••" }}</code>
              <q-btn
                v-if="password"
                flat
                round
                dense
                icon="content_copy"
                aria-label="Copy local password"
                @click="copyToClipboard(password)"
              />
              <q-btn
                v-if="
                  access.admin &&
                  status.updated &&
                  ['idle', 'ack'].includes(status.state)
                "
                flat
                round
                dense
                :loading="busy"
                :icon="password ? 'visibility_off' : 'visibility'"
                :aria-label="
                  password ? 'Hide local password' : 'Reveal local password'
                "
                @click="password ? clear() : selectKey('admin')"
              />
              <q-btn
                v-if="
                  access.initialize &&
                  status.state === 'unmanaged' &&
                  report.admin_rotation_enabled
                "
                flat
                dense
                no-caps
                label="Initialize"
                @click="initialize"
              />
            </div>
            <div class="text-caption">
              onyst_admin.la<template v-if="adminStatus">
                · {{ adminStatus }}</template
              >
            </div>
            <div v-if="!access.admin && !unavailable" class="text-caption">
              {{ accessMessage(status, "View Local Admin Password") }}
            </div>
          </div>
        </div>
        <div class="field">
          <b>TPM Status</b
          ><span
            >[Present: {{ flag(report.tpm_present) }}] [Ready:
            {{ flag(report.tpm_ready) }}]</span
          >
        </div>
        <div class="field">
          <b>TPM Version</b
          ><span>{{ report.tpm_version || "Not reported" }}</span>
        </div>
        <div class="field">
          <b>BitLocker C: Drive</b>
          <div>
            <span
              :class="
                drive &&
                !status.ignore &&
                (drive.ConversionStatus !== 1 || drive.ProtectionStatus !== 1)
                  ? 'text-warning'
                  : ''
              "
              >{{ driveStatus }}</span
            >
            <div v-if="drive" class="text-caption">
              Protection {{ ["off", "on", "unknown"][drive.ProtectionStatus] }}
            </div>
          </div>
        </div>
        <div class="field">
          <b>Ignore BitLocker Status</b>
          <div>
            <q-checkbox
              dense
              :model-value="!!status.ignore"
              :disable="!status.editable || busy"
              aria-label="Ignore BitLocker Status"
              @update:model-value="(ignore) => save({ ignore })"
            />
            <q-tooltip
              >Suppress the Overview warning. Inventory continues
              hourly.</q-tooltip
            >
          </div>
        </div>
      </div>
      <div>
        <div class="row items-center">
          <b>BitLocker Keys</b><q-space />
          <q-btn
            v-if="access.addRecovery"
            dense
            flat
            no-caps
            label="Manual fallback"
            @click="addRecord"
          />
          <q-btn
            v-if="access.recovery && status.records?.length"
            dense
            flat
            round
            :loading="busy"
            :icon="keys.length ? 'visibility_off' : 'visibility'"
            aria-label="Toggle BitLocker recovery records"
            @click="keys.length ? clear() : selectKey('recovery')"
          />
        </div>
        <div
          v-if="access.recovery"
          class="q-my-sm"
          aria-label="Hourly recovery coverage"
        >
          <div
            v-for="(row, index) in coverageRows"
            :key="index"
            class="row justify-between q-gutter-x-sm"
          >
            <b class="volume-label">{{ row.label }}</b>
            <span :class="row.attention ? 'text-warning' : ''">{{
              row.state
            }}</span>
          </div>
          <div v-if="!coverageRows.length" class="text-warning">
            No volumes reported. Coverage is unknown.
          </div>
        </div>
        <div v-if="status.reported" class="text-caption">
          {{ escrowNotice(report.escrow_status) }}
        </div>
        <div class="records q-pa-sm" tabindex="0">
          <span v-if="unavailable">Windows inventory is unavailable.</span>
          <span v-else-if="!access.recovery">{{
            accessMessage(status, "View BitLocker Recovery Keys")
          }}</span>
          <template v-else>
            <div v-if="status.recorded" class="text-caption">
              Updated {{ date(status.recorded) }}
            </div>
            <div
              v-for="(item, i) in status.records"
              :key="item.id"
              class="q-my-sm"
            >
              <div>
                {{ item.drive || "Volume " + item.volume }} · {{ item.id }}
              </div>
              <code>{{ keys[i] || "••••••••••••••••" }}</code>
              <q-btn
                v-if="keys[i]"
                flat
                round
                dense
                icon="content_copy"
                :aria-label="'Copy ' + item.drive + ' recovery key'"
                @click="copyToClipboard(keys[i])"
              />
            </div>
            <span v-if="!status.records?.length"
              >No recovery records stored.</span
            >
          </template>
        </div>
        <div class="text-caption q-mt-xs">
          TRMM logs reveal requests. Values hide after 20 seconds.
          <template v-if="access.admin">
            Opening the local password schedules rotation in 24 hours.
          </template>
        </div>
      </div>
    </div>
    <input ref="file" hidden type="file" accept=".pem" @change="unlock" />
    <div v-if="message" class="text-warning" role="status">{{ message }}</div>
    <q-dialog v-model="adding" @hide="wipeEntry">
      <q-card style="width: 460px"
        ><q-card-section class="text-h6"
          >Add a BitLocker recovery record</q-card-section
        >
        <q-card-section class="q-gutter-sm">
          <q-input
            v-model="driveLetter"
            label="Drive letter"
            maxlength="1"
            outlined
            dense
          />
          <q-input
            v-model="protector"
            label="Recovery protector ID (GUID)"
            outlined
            dense
          />
          <q-input
            v-model="recovery"
            type="password"
            autocomplete="off"
            label="Recovery password (8 groups of 6 digits)"
            outlined
            dense
          />
          <q-file
            v-if="!status.managed"
            v-model="publicFile"
            accept=".pem"
            label="Dedicated recovery public key (SPKI PEM)"
            outlined
            dense
          />
          <span class="text-caption"
            >Only the encrypted record is sent. Check the drive and protector ID
            first.</span
          >
          <div role="alert">{{ entryError }}</div>
        </q-card-section>
        <q-card-actions align="right"
          ><q-btn flat no-caps label="Cancel" v-close-popup /><q-btn
            color="primary"
            no-caps
            label="Encrypt and save"
            :loading="busy"
            @click="storeRecord"
        /></q-card-actions>
      </q-card>
    </q-dialog>
  </section>
</template>
<script setup>
import axios from "axios";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useQuasar, copyToClipboard } from "quasar";
import { coverage, escrowNotice } from "@/utils/recoveryCoverage";
import {
  accessMessage,
  overviewAccess,
  rotationStatus,
} from "@/utils/overviewAccess";

const props = defineProps({ agentId: { type: String, required: true } });
const q = useQuasar();
const status = ref({}),
  unavailable = ref(false),
  busy = ref(false),
  password = ref(""),
  keys = ref([]),
  file = ref(null),
  message = ref("");
const adding = ref(false),
  driveLetter = ref("C"),
  protector = ref(""),
  recovery = ref(""),
  publicFile = ref(null),
  entryError = ref("");
const url =
  "agents/" + encodeURIComponent(props.agentId) + "/windows-overview/";
const controller = new AbortController();
const config = { signal: controller.signal, skipGlobalErrorNotify: true };
const report = computed(() => status.value.report || {});
const access = computed(() => overviewAccess(status.value));
const coverageRows = computed(() =>
  coverage(report.value.volumes, status.value.records),
);
const drive = computed(() =>
  report.value.volumes?.find((v) => v.DriveLetter === "C:"),
);
const driveStatus = computed(
  () =>
    [
      "FullyDecrypted",
      "FullyEncrypted",
      "EncryptionInProgress",
      "DecryptionInProgress",
      "EncryptionPaused",
      "DecryptionPaused",
    ][drive.value?.ConversionStatus] || "Not reported",
);
const date = (value) => new Date(value).toLocaleString();
const flag = (value) =>
  value === true ? "True" : value === false ? "False" : "Unknown";
import { browserRecipient, checkRecords } from "@/utils/browserRecipient";
const adminStatus = computed(() =>
  unavailable.value
    ? "Windows inventory is unavailable"
    : rotationStatus(status.value, date),
);
let timer, refreshTimer, purpose;
function clear() {
  password.value = "";
  keys.value = [];
  clearTimeout(timer);
}
function wipeEntry() {
  recovery.value = "";
  protector.value = "";
  publicFile.value = null;
  entryError.value = "";
}
function addRecord() {
  wipeEntry();
  adding.value = true;
}
async function refresh() {
  if (busy.value) return;
  try {
    const { data } = await axios.get(url, config);
    if (controller.signal.aborted) return;
    const next = overviewAccess(data);
    if (
      password.value &&
      (!next.admin || status.value.updated !== data.updated)
    )
      clear();
    if (
      keys.value.length &&
      (!next.recovery || status.value.recorded !== data.recorded)
    )
      clear();
    if (!next.addRecovery) adding.value = false;
    status.value = data;
    unavailable.value = false;
  } catch {
    if (controller.signal.aborted) return;
    clear();
    adding.value = false;
    status.value = {};
    unavailable.value = true;
  }
}
async function save(data) {
  if (busy.value) return;
  busy.value = true;
  try {
    await axios.post(url, data, config);
    message.value = "";
  } catch {
    message.value = "Could not update this device.";
  } finally {
    busy.value = false;
    await refresh();
  }
}
function initialize() {
  q.dialog({
    title: "Initialize onyst_admin.la?",
    message:
      "This will replace the existing account password when the device is online and idle. Verify the pinned recovery key and a separate recovery login first.",
    cancel: true,
  }).onOk(() => save({ action: "initialize" }));
}
function selectKey(what) {
  clear();
  if (status.value.managed) return unlock(what);
  purpose = what;
  q.dialog({
    title: "Unlock protected record",
    message:
      "Select the dedicated ONYST PKCS#8 private PEM file. Decryption stays in this tab. Opening the admin record starts its 24-hour timer.",
    cancel: true,
  }).onOk(() => file.value?.click());
}
function bytes(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
async function importPEM(f, privateKey) {
  if (!f || f.size > 12000) throw Error();
  const b64 = (await f.text()).replace(/-----[^-]+-----|\s/g, "");
  const key = await crypto.subtle.importKey(
    privateKey ? "pkcs8" : "spki",
    bytes(b64),
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    [privateKey ? "decrypt" : "encrypt"],
  );
  if (![3072, 4096].includes(key.algorithm.modulusLength)) throw Error();
  return key;
}
function algorithm(label) {
  return { name: "RSA-OAEP", label: new TextEncoder().encode(label) };
}
async function unlock(event) {
  if (busy.value) return;
  const managed = typeof event === "string";
  const f = managed ? null : event.target.files?.[0];
  if (!managed) event.target.value = "";
  if (!managed && !f) return;
  busy.value = true;
  const admin = (managed ? event : purpose) === "admin";
  try {
    const { key, recipient } = managed
      ? await browserRecipient()
      : { key: await importPEM(f, true) };
    const { data } = await axios.post(
      url,
      { action: admin ? "reveal" : "recovery", recipient },
      config,
    );
    if (!admin) checkRecords(status.value.records, data);
    const results = await Promise.all(
      (admin ? [data] : data).map(async (r) => {
        const label = admin
          ? "ONYST-admin:" + r.id
          : "ONYST-bitlocker:" + props.agentId + ":" + r.id;
        return new TextDecoder().decode(
          await crypto.subtle.decrypt(algorithm(label), key, bytes(r.sealed)),
        );
      }),
    );
    if (controller.signal.aborted || document.hidden || !document.hasFocus())
      return;
    if (admin) password.value = results[0];
    else keys.value = results;
    timer = setTimeout(clear, 20000);
    message.value = "";
  } catch {
    message.value =
      "Unable to unlock. Check access, synchronization and the dedicated key.";
  } finally {
    busy.value = false;
    await refresh();
  }
}
async function storeRecord() {
  busy.value = true;
  try {
    const id = protector.value.toUpperCase().trim().replace(/[{}]/g, "");
    const drive = driveLetter.value.toUpperCase().trim() + ":";
    const value = recovery.value.trim();
    if (
      !/^[A-Z]:$/.test(drive) ||
      !/^[A-F0-9]{8}(-[A-F0-9]{4}){3}-[A-F0-9]{12}$/.test(id) ||
      !/^\d{6}(-\d{6}){7}$/.test(value)
    )
      throw Error();
    const key = status.value.managed
      ? await crypto.subtle.importKey(
          "spki",
          bytes(status.value.managed),
          { name: "RSA-OAEP", hash: "SHA-256" },
          false,
          ["encrypt"],
        )
      : await importPEM(publicFile.value, false);
    const encrypted = await crypto.subtle.encrypt(
      algorithm("ONYST-bitlocker:" + props.agentId + ":" + id),
      key,
      new TextEncoder().encode(value),
    );
    const sealed = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
    await axios.post(
      url,
      { action: "escrow", records: [{ id, drive, sealed }] },
      config,
    );
    adding.value = false;
  } catch {
    entryError.value =
      "Check drive, ID, password and key. Existing IDs cannot be overwritten.";
  } finally {
    busy.value = false;
    await refresh();
  }
}
onMounted(() => {
  refresh();
  refreshTimer = setInterval(refresh, 60000);
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", clear);
});
onBeforeUnmount(() => {
  controller.abort();
  clear();
  wipeEntry();
  clearInterval(refreshTimer);
  window.removeEventListener("blur", clear);
  document.removeEventListener("visibilitychange", clear);
});
</script>
<style scoped>
.volume-label {
  overflow-wrap: anywhere;
}
.windows-overview {
  border: 1px solid #8885;
  border-radius: 6px;
}
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr));
  gap: 24px;
}
.field {
  display: grid;
  grid-template-columns: 40% 1fr;
  gap: 10px;
  margin: 9px 0;
}
.records {
  margin-top: 6px;
  overflow: auto;
  height: 148px;
  border: 1px solid #8887;
  border-radius: 4px;
}
.field,
.records {
  overflow-wrap: anywhere;
}
</style>

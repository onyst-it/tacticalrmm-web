<template>
  <section v-if="status?.enabled" class="q-mt-md">
    <h3 class="text-subtitle1 text-weight-bold q-mb-sm">CortenDesk</h3>
    <div v-if="status.rustdesk_id" class="row items-center q-gutter-xs">
      <span>RD ID</span>
      <code class="q-ml-sm">{{ status.rustdesk_id }}</code>
      <q-btn
        flat
        dense
        icon="content_copy"
        aria-label="Copy RustDesk ID"
        @click="copyId"
        ><q-tooltip>Copy RD ID</q-tooltip></q-btn
      >
      <q-btn
        flat
        dense
        no-caps
        icon="computer"
        label="Open desktop client"
        :href="status.desktop_url"
      />
      <q-btn
        flat
        dense
        no-caps
        icon="open_in_new"
        label="Open in browser"
        :href="status.web_url"
        target="_blank"
        rel="noopener noreferrer"
      />
    </div>
    <div
      v-if="hasPassword && status.operator"
      class="row items-center q-gutter-xs"
    >
      <span>RD Password</span>
      <code class="q-ml-sm">{{ displayedPassword || "••••••••••••" }}</code>
      <q-btn
        flat
        dense
        :icon="displayedPassword ? 'visibility_off' : 'visibility'"
        :aria-label="
          displayedPassword
            ? 'Hide RustDesk password'
            : 'Show RustDesk password'
        "
        :disable="busy"
        @click="displayedPassword ? clearPassword() : usePassword(false)"
      />
      <q-btn
        flat
        dense
        icon="content_copy"
        aria-label="Copy RustDesk password"
        :disable="busy"
        @click="usePassword(true)"
        ><q-tooltip>Copy RD password</q-tooltip></q-btn
      >
    </div>
    <div v-if="hasPassword && status.operator" class="text-caption">
      {{
        status.rotation_due
          ? "Rotation due " + new Date(status.rotation_due).toLocaleString()
          : "Revealing or copying schedules rotation in 24 hours."
      }}
    </div>
    <div v-if="statusMessage" class="q-mt-xs" role="status">
      {{ statusMessage }}
    </div>
    <div v-if="status.operator" class="q-mt-sm row q-gutter-xs">
      <q-btn
        v-if="status.state === 'unlinked'"
        outline
        dense
        no-caps
        label="Verify RustDesk link"
        icon="link"
        :loading="busy"
        :disable="!status.online"
        @click="confirmLink"
      />
      <q-btn
        v-else-if="
          status.allow_cli_password_rotation &&
          (status.state === 'linked' || hasPassword)
        "
        outline
        dense
        no-caps
        label="Roll RD Password"
        icon="autorenew"
        :loading="busy"
        :disable="!status.online"
        @click="confirmRotation"
      />
      <q-btn
        v-else-if="
          status.state === 'sync_pending' ||
          (status.state === 'apply_pending' &&
            status.allow_cli_password_rotation)
        "
        outline
        dense
        no-caps
        :label="
          status.state === 'sync_pending'
            ? 'Retry CortenDesk sync'
            : 'Retry RD password rotation'
        "
        icon="autorenew"
        :loading="busy"
        :disable="status.state === 'apply_pending' && !status.online"
        @click="act('retry')"
      />
      <q-btn
        flat
        dense
        icon="refresh"
        aria-label="Refresh CortenDesk status"
        :disable="busy"
        @click="refresh"
        ><q-tooltip>Refresh CortenDesk status</q-tooltip></q-btn
      >
    </div>
    <div v-if="message" class="q-mt-xs" role="status">{{ message }}</div>
  </section>
</template>

<script setup>
import axios from "axios";
import { copyToClipboard, useQuasar } from "quasar";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({ agentId: { type: String, required: true } });
const quasar = useQuasar();
const status = ref(null);
const displayedPassword = ref("");
const busy = ref(false);
const message = ref("");
const controller = new AbortController();
const url = `agents/${encodeURIComponent(props.agentId)}/cortendesk/`;
const config = { signal: controller.signal, skipGlobalErrorNotify: true };
const hasPassword = computed(() => status.value?.state === "ready");
const statusMessage = computed(
  () =>
    ({
      unlinked: "RustDesk link awaiting verification.",
      apply_pending: status.value?.allow_cli_password_rotation
        ? "Endpoint password change is unconfirmed. Retry to apply the same password."
        : "Endpoint password change is unconfirmed. Enable CLI rotation to retry.",
      sync_pending:
        "Endpoint password updated. CortenDesk address book sync is pending.",
      scope_changed:
        "CortenDesk link needs administrator review after an asset or book change.",
    })[status.value?.state],
);
let maskTimer;

function clearPassword() {
  clearTimeout(maskTimer);
  displayedPassword.value = "";
}

function report(error, fallback) {
  if (!controller.signal.aborted)
    message.value = error.response?.data?.detail || fallback;
}

async function refresh() {
  clearPassword();
  try {
    status.value = (await axios.get(url, config)).data;
  } catch (error) {
    report(error, "CortenDesk status is unavailable.");
  }
}

async function act(action, fields = {}) {
  if (busy.value || controller.signal.aborted) return;
  busy.value = true;
  message.value = "";
  clearPassword();
  try {
    await axios.post(`${url}action/`, { action, ...fields }, config);
    if (!controller.signal.aborted)
      message.value =
        action === "link"
          ? "RustDesk link verified."
          : "RustDesk password synchronized.";
  } catch (error) {
    report(error, "CortenDesk action did not complete.");
  } finally {
    if (!controller.signal.aborted) await refresh();
    busy.value = false;
  }
}

function confirmLink() {
  quasar
    .dialog({
      title: "Verify RustDesk link",
      message: "Enter this device’s ID from the CortenDesk console.",
      prompt: {
        model: "",
        type: "text",
        isValid: (value) => /^[a-zA-Z0-9_-]{1,32}$/.test(value.trim()),
      },
      cancel: true,
    })
    .onOk((value) => act("link", { rustdesk_id: value.trim() }));
}

function confirmRotation() {
  quasar
    .dialog({
      title: "Roll RD Password",
      message:
        "Set a new unattended password and update its CortenDesk address book? Windows auditing or endpoint monitoring can record the password argument.",
      cancel: true,
    })
    .onOk(() => act("rotate"));
}

async function copyId() {
  try {
    await copyToClipboard(status.value.rustdesk_id);
    message.value = "RustDesk ID copied.";
  } catch {
    message.value = "Could not copy the RustDesk ID.";
  }
}

async function usePassword(copy) {
  if (busy.value) return;
  busy.value = true;
  message.value = "";
  clearPassword();
  try {
    const { data, headers } = await axios.post(
      `${url}action/`,
      { action: "reveal" },
      config,
    );
    if (controller.signal.aborted) return;
    if (headers["x-rotation-due"])
      status.value.rotation_due = headers["x-rotation-due"];
    if (copy) {
      await copyToClipboard(data.password);
      message.value = "RustDesk password copied.";
    } else {
      displayedPassword.value = data.password;
      maskTimer = setTimeout(clearPassword, 20000);
    }
  } catch (error) {
    report(
      error,
      copy
        ? "Could not copy the RustDesk password."
        : "Could not show the RustDesk password.",
    );
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  refresh();
  window.addEventListener("blur", clearPassword);
});
onBeforeUnmount(() => {
  clearPassword();
  controller.abort();
  window.removeEventListener("blur", clearPassword);
});
</script>

<template>
  <span
    v-if="row.logged_username && row.logged_username !== '-'"
    :class="{ 'text-italic': row.italic }"
    :aria-label="[row.logged_username, ...details].join('. ')"
    tabindex="0"
    @focus="showTooltip = true"
    @blur="showTooltip = false"
  >
    {{ row.logged_username
    }}<span v-if="context?.admin === true"> (ADMIN)</span>
    <q-tooltip v-model="showTooltip">
      <div v-for="detail in details" :key="detail">{{ detail }}</div>
    </q-tooltip>
  </span>
  <span v-else>{{ row.logged_username }}</span>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({ row: { type: Object, required: true } });
const showTooltip = ref(false);
const context = computed(() => props.row.windows_user_context);
const accountTypes = {
  ad: "Active Directory account",
  entra: "Microsoft Entra account",
  microsoft: "Microsoft account",
  local: "Local Windows account",
};

const details = computed(() => {
  const { status, italic, plat } = props.row;
  const session =
    status !== "online"
      ? "Last reported user. The endpoint is offline."
      : italic
        ? "Last reported user. The agent reports that nobody is currently signed in."
        : "User in the latest reported session.";
  if (plat !== "windows") return [session];
  if (!context.value)
    return [session, "The agent has not reported Windows account details."];

  const { account_type, ad_joined, ad_domain, entra_joined, admin } =
    context.value;
  const lines = [
    session,
    accountTypes[account_type] ?? "Windows account type unavailable.",
  ];
  if (ad_joined && entra_joined) lines.push("Hybrid Microsoft Entra joined");
  else if (entra_joined) lines.push("Microsoft Entra joined");
  if (ad_joined)
    lines.push(
      ad_domain
        ? "Domain joined · " + ad_domain
        : "Domain joined · DNS domain unavailable",
    );
  if (ad_joined === false && entra_joined === false)
    lines.push("Workgroup device");
  if (ad_joined == null && entra_joined == null)
    lines.push("Device join status unavailable.");
  if (admin === true)
    lines.push("Member of Administrators or an AD group ending in “ Admins”.");
  else if (admin == null) lines.push("Administrator membership unavailable.");
  return lines;
});
</script>

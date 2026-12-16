<template>
  <div v-for="(group, index) in groups" :key="group.id">
    <q-separator v-if="index" />
    <div v-for="row in group.rows" :key="row.id">
      <span class="text-overline">{{ row.key }}:</span>
      <q-badge color="primary" class="q-ml-sm text-caption">{{
        row.value
      }}</q-badge>
      <q-btn
        v-if="!!row.value"
        size="sm"
        class="q-ml-xs"
        flat
        round
        icon="content_copy"
        @click="copyValueToClip(row.value)"
      >
        <q-tooltip>Copy to Clipboard</q-tooltip>
      </q-btn>
    </div>
  </div>
</template>

<script setup>
import { copyToClipboard } from "quasar";
import { notifySuccess } from "@/utils/notify";

defineProps({ groups: { type: Array, required: true } });

function copyValueToClip(value) {
  copyToClipboard(value).then(() => {
    notifySuccess("Copied to clipboard");
  });
}
</script>

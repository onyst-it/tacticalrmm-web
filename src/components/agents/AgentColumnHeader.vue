<template>
  <q-th :props="scope" @contextmenu.prevent.stop="openFilter">
    <q-icon v-if="header.icon" :name="header.icon" size="1.3em">
      <q-tooltip>{{ label }}</q-tooltip>
    </q-icon>
    <template v-else>{{ scope.col.label }}</template>
    <q-btn
      flat
      round
      dense
      size="sm"
      icon="filter_alt"
      class="column-filter-button"
      :class="{ 'column-filter-button--active': rule }"
      :color="rule ? 'primary' : undefined"
      :aria-label="'Filter ' + label"
      aria-haspopup="dialog"
      @click.stop="openFilter"
      @keydown.stop
    />
    <q-menu ref="menu" no-parent-event anchor="bottom start" self="top start">
      <q-form class="column-filter-form q-pa-md" @submit="applyFilter">
        <div class="text-subtitle2 q-mb-sm">Filter {{ label }}</div>
        <q-select
          v-if="fields.length > 1"
          dense
          outlined
          emit-value
          map-options
          label="Field"
          :model-value="draft.field"
          :options="fields.map(({ name, label }) => ({ value: name, label }))"
          @update:model-value="selectField"
        />
        <q-select
          v-model="draft.operator"
          dense
          outlined
          emit-value
          map-options
          class="q-mt-sm"
          label="Operator"
          :options="operators"
          @update:model-value="error = ''"
        />
        <template v-if="filterNeedsValue(draft.operator)">
          <q-select
            v-if="options"
            v-model="draft.value"
            dense
            outlined
            emit-value
            map-options
            class="q-mt-sm"
            label="Value"
            :options="options"
            @update:model-value="error = ''"
          />
          <q-input
            v-else
            v-model="draft.value"
            dense
            outlined
            class="q-mt-sm"
            label="Value"
            :type="field.type === 'date' ? 'date' : 'text'"
            :inputmode="field.type === 'number' ? 'decimal' : undefined"
            :stack-label="field.type === 'date'"
            @update:model-value="error = ''"
          />
        </template>
        <div v-if="error" class="text-negative q-mt-sm" role="alert">
          {{ error }}
        </div>
        <div class="row justify-end q-gutter-sm q-mt-sm">
          <q-btn flat label="Clear" :disable="!rule" @click="clearFilter" />
          <q-btn unelevated color="primary" label="Apply" type="submit" />
        </div>
      </q-form>
    </q-menu>
  </q-th>
</template>

<script setup>
import { computed, ref } from "vue";
import {
  agentColumnFields,
  agentFilterHeaders,
  agentFilterOperators,
  compileAgentColumnFilter,
  filterNeedsValue,
} from "@/utils/agentColumnFilters";

const props = defineProps({
  scope: { type: Object, required: true },
  rule: Object,
});
const emit = defineEmits(["change-filter"]);
const menu = ref(null);
const draft = ref({});
const error = ref("");
const header = computed(() => agentFilterHeaders[props.scope.col.name] ?? {});
const label = computed(() => header.value.label || props.scope.col.label);
const fields = computed(() => agentColumnFields(props.scope.col));
const field = computed(
  () =>
    fields.value.find(({ name }) => name === draft.value.field) ??
    fields.value[0],
);
const operators = computed(() => agentFilterOperators(field.value.type));
const options = computed(() =>
  field.value.type === "boolean"
    ? [
        { value: true, label: "Yes" },
        { value: false, label: "No" },
      ]
    : field.value.options,
);

function selectField(name) {
  const selected = fields.value.find((item) => item.name === name);
  draft.value = {
    field: name,
    operator: agentFilterOperators(selected.type)[0].value,
    value: null,
  };
  error.value = "";
}

function openFilter(event) {
  selectField(fields.value[0].name);
  if (props.rule) draft.value = { ...props.rule };
  menu.value.show(event);
}

function applyFilter() {
  try {
    compileAgentColumnFilter(props.scope.col, draft.value);
  } catch (exception) {
    error.value = exception.message;
    return;
  }
  emit("change-filter", { ...draft.value });
  menu.value.hide();
}

function clearFilter() {
  emit("change-filter", null);
  menu.value.hide();
}
</script>

<style scoped>
.column-filter-form {
  width: 280px;
  max-width: 90vw;
}

.column-filter-button {
  opacity: 0;
}

th:hover .column-filter-button,
.column-filter-button:focus-visible,
.column-filter-button--active {
  opacity: 1;
}

@media (hover: none) {
  .column-filter-button {
    opacity: 1;
  }
}
</style>

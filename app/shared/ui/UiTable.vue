<template>
  <div class="ui-table-wrapper">
    <table class="ui-table">
      <thead v-if="$slots.head">
        <slot name="head" />
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>

<style scoped lang="scss">
.ui-table-wrapper {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.ui-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;

  :deep(th) {
    height: 2.5rem;
    padding: 0 1rem;
    text-align: left;
    font-weight: 500;
    color: var(--muted-foreground);
    border-bottom: 1px solid var(--border);
    background-color: var(--muted);
  }

  :deep(td) {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
  }

  :deep(tr:last-child td) {
    border-bottom: none;
  }

  :deep(tr:hover td) {
    background-color: var(--muted);
  }
}
</style>

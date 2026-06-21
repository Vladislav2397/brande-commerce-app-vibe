<template>
  <div class="ui-table-layout">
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
    <div v-if="$slots.footer" class="ui-table-layout__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.ui-table-layout {
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1rem;
    border-top: 1px solid var(--border);
    background-color: var(--background);
  }
}

.ui-table-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.ui-table {
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  table-layout: auto;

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

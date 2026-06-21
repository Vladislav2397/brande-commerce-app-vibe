<script setup lang="ts">
defineProps<{
  label: string
  value: string
  hint?: string
}>()
</script>

<template>
  <div class="stat-card">
    <p class="stat-card__label text-muted text-sm">
      {{ label }}
    </p>
    <p class="stat-card__value">
      {{ value }}
    </p>
    <p v-if="hint" class="stat-card__hint text-muted text-sm">
      {{ hint }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.stat-card {
  padding: 1.25rem 1.5rem;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background-color: var(--card);

  &__label {
    margin-bottom: 0.375rem;
  }

  &__value {
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.025em;
  }

  &__hint {
    margin-top: 0.375rem;
  }
}
</style>

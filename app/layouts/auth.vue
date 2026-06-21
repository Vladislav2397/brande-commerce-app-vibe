<template>
  <div class="auth-layout">
    <StorefrontHeader />
    <main class="auth-layout__main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import StorefrontHeader from '@widgets/storefront-header/StorefrontHeader.vue'
</script>

<style scoped lang="scss">
.auth-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--background);

  &__main {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.5rem 4rem;
  }
}
</style>

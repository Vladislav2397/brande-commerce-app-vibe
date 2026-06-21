<template>
  <div>
    <StorefrontHeader />
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import StorefrontHeader from '@widgets/storefront-header/StorefrontHeader.vue'
</script>

<style scoped lang="scss">
.main {
  padding: 2rem 0 4rem;
}
</style>

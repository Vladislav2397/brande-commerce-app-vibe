<template>
  <div class="admin-layout">
    <AdminSidebar />
    <main class="admin-layout__main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import AdminSidebar from '@widgets/admin-sidebar/AdminSidebar.vue'

useHead({
  meta: [
    { name: 'robots', content: 'noindex, nofollow, noarchive' },
    { name: 'googlebot', content: 'noindex, nofollow, noarchive' },
  ],
})
</script>

<style scoped lang="scss">
.admin-layout {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;

  &__main {
    flex: 1;
    min-width: 0;
    padding: 2rem;
    overflow-x: auto;
  }
}
</style>

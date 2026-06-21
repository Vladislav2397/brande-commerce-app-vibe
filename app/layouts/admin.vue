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
</script>

<style scoped lang="scss">
.admin-layout {
  display: flex;
  min-height: 100vh;

  &__main {
    flex: 1;
    padding: 2rem;
    overflow-x: auto;
  }
}
</style>

<script setup lang="ts">
import AdminDashboard from '@widgets/admin-dashboard/AdminDashboard.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { data, pending, error, refresh } = await useFetch('/api/admin/analytics')
</script>

<template>
  <div>
    <div v-if="error" class="alert alert--error">
      Не удалось загрузить аналитику
    </div>

    <AdminDashboard
      v-else-if="data"
      :analytics="data"
      :pending="pending"
      @refresh="refresh()"
    />
  </div>
</template>

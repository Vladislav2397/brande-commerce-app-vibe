<script setup lang="ts">
import ProfileSummary from '@entities/user/ui/ProfileSummary.vue'
import ProfileForm from '@features/profile/ui/ProfileForm.vue'
import { useAuth } from '@features/auth/model/useAuth'
import { useFavorites } from '@features/favorites/model/useFavorites'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  middleware: 'auth',
})

usePageTitle('Профиль')

const { user } = useAuth()
const { count: favoritesCount } = useFavorites()

const { data: ordersData, pending, error } = await useFetch('/api/orders')

const ordersCount = computed(() => ordersData.value?.orders?.length ?? 0)
</script>

<template>
  <div class="container profile-page">
    <h1 class="page-title">
      Профиль
    </h1>

    <div v-if="!user" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить данные профиля
    </div>

    <div v-else class="profile-page__grid">
      <ProfileSummary
        :user="user"
        :orders-count="pending ? 0 : ordersCount"
        :favorites-count="favoritesCount"
      />
      <ProfileForm :user="user" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.profile-page {
  max-width: 960px;

  &__grid {
    display: grid;
    grid-template-columns: minmax(260px, 320px) 1fr;
    gap: 1.5rem;
    align-items: start;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }
}
</style>

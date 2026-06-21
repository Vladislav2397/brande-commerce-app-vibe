<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import { useFavorites } from '@features/favorites/model/useFavorites'
import UiButton from '@shared/ui/UiButton.vue'

const props = withDefaults(defineProps<{
  productId: number
  size?: 'sm' | 'default'
}>(), {
  size: 'default',
})

const { isAuthenticated } = useAuth()
const { isFavorite, toggleFavorite } = useFavorites()
const loading = ref(false)
const message = ref('')

const active = computed(() => isFavorite(props.productId))

async function handleClick(event: Event) {
  event.preventDefault()
  event.stopPropagation()

  if (!isAuthenticated.value) {
    await navigateTo({ path: '/login', query: { redirect: useRoute().fullPath } })
    return
  }

  message.value = ''
  loading.value = true

  const result = await toggleFavorite(props.productId)

  if (!result.success && result.message) {
    message.value = result.message
  }

  loading.value = false
}
</script>

<template>
  <div class="favorite-button">
    <UiButton
      :variant="active ? 'default' : 'outline'"
      :size="size"
      :loading="loading"
      :aria-pressed="active"
      class="favorite-button__btn"
      @click="handleClick"
    >
      {{ active ? '♥ В избранном' : '♡ В избранное' }}
    </UiButton>
    <p v-if="message" class="favorite-button__message text-destructive text-sm">
      {{ message }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.favorite-button {
  &__btn {
    white-space: nowrap;
  }

  &__message {
    margin-top: 0.25rem;
  }
}
</style>

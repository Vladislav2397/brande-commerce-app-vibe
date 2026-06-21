<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import { useFavorites } from '@features/favorites/model/useFavorites'
import UiButton from '@shared/ui/UiButton.vue'

const props = withDefaults(defineProps<{
  productId: number
  size?: 'sm' | 'default'
  iconOnly?: boolean
}>(), {
  size: 'default',
  iconOnly: false,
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
  <div class="favorite-button" :class="{ 'favorite-button--icon-only': iconOnly }">
    <UiButton
      :variant="active ? 'default' : 'outline'"
      :size="size"
      :loading="loading"
      :aria-pressed="active"
      :aria-label="active ? 'Убрать из избранного' : 'Добавить в избранное'"
      class="favorite-button__btn"
      :class="{ 'favorite-button__btn--icon-only': iconOnly }"
      @click="handleClick"
    >
      <template v-if="iconOnly">
        {{ active ? '♥' : '♡' }}
      </template>
      <template v-else>
        {{ active ? '♥ В избранном' : '♡ В избранное' }}
      </template>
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

    &--icon-only {
      width: 2.25rem;
      padding: 0;
      font-size: 1rem;
      line-height: 1;
    }
  }

  &--icon-only {
    position: relative;
    flex-shrink: 0;
  }

  &__message {
    margin-top: 0.25rem;
  }

  &--icon-only &__message {
    position: absolute;
    top: calc(100% + 0.25rem);
    right: 0;
    margin-top: 0;
    min-width: 10rem;
    text-align: right;
    white-space: normal;
  }
}
</style>

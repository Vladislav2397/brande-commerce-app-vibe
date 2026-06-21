import type { MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'

/** Устанавливает заголовок вкладки браузера: «Страница | Название приложения» */
export function usePageTitle(title: MaybeRefOrGetter<string>) {
  const config = useRuntimeConfig()

  useHead({
    title: computed(() => {
      const pageTitle = toValue(title)
      const appName = config.public.appName as string
      return pageTitle ? `${pageTitle} | ${appName}` : appName
    }),
  })
}

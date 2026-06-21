const STATUS_LABELS: Record<string, string> = {
  pending: 'В обработке',
  completed: 'Выполнен',
  cancelled: 'Отменён',
}

export function formatOrderStatus(status: string): string {
  return STATUS_LABELS[status] ?? status
}

export function formatOrderDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

import { ORDER_STATUSES, type OrderStatus } from './orderStatuses'

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'В обработке',
  processing: 'Собирается',
  completed: 'Выполнен',
  cancelled: 'Отменён',
}

export function formatOrderStatus(status: string): string {
  return STATUS_LABELS[status as OrderStatus] ?? status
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

export { ORDER_STATUSES }

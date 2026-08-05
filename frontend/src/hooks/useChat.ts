import { useMutation } from '@tanstack/react-query'
import { sendChatMessage } from '@/lib/api'

export function useChat() {
  return useMutation({
    mutationFn: (query: string) => sendChatMessage({ query }),
  })
}

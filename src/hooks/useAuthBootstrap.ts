import { useCurrentSession } from './useCurrentSession'

export function useAuthBootstrap() {
  const { isBootstrapping } = useCurrentSession()

  return {
    isBootstrapping,
  }
}

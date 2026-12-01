import { computed, ref, shallowRef } from 'vue'

interface MutationOptions<TVars, TResult> {
  /** Key prefixes to refresh afterwards (see CONSOLE_KEYS). */
  invalidate?: string[]
  /** Also refresh stats/activity/versions/notifications (default true; turn off for preference-like writes). */
  sideEffects?: boolean
  success?: string | ((result: TResult, vars: TVars) => string | null)
  /** Toast title on failure (the API's message is the description). */
  error?: string
  /** No toasts at all (autosave, reorder...). */
  silent?: boolean
  onSuccess?: (result: TResult, vars: TVars) => void | Promise<void>
}

/**
 * Wraps an API call with pending state, cache invalidation and toasts
 * (replacement for the source's `useApiMutation`). Call it at the top of setup.
 *
 *   const remove = useConsoleMutation((id: string) => api.projects.remove(id), {
 *     invalidate: [CONSOLE_KEYS.projects], success: 'Project deleted',
 *   })
 *   remove.mutate(id)            // fire and forget; errors are toasted
 *   await remove.mutateAsync(id) // throws on failure (use for forms that map server errors)
 */
export function useConsoleMutation<TVars = void, TResult = unknown>(
  fn: (vars: TVars) => Promise<TResult>,
  options: MutationOptions<TVars, TResult> = {},
) {
  const toast = useToast()
  const invalidate = useConsoleInvalidate()
  const inflight = ref(0)
  const error = shallowRef<unknown>(null)

  async function mutateAsync(vars: TVars): Promise<TResult> {
    inflight.value++
    error.value = null

    try {
      const result = await fn(vars)

      await invalidate([
        ...(options.invalidate ?? []),
        ...(options.sideEffects === false ? [] : CONSOLE_SIDE_EFFECT_KEYS),
      ])

      const message = typeof options.success === 'function' ? options.success(result, vars) : options.success
      if (message && !options.silent) toast.success(message)

      await options.onSuccess?.(result, vars)
      return result
    } catch (e) {
      error.value = e
      if (!options.silent) toast.error(options.error ?? 'Something went wrong', apiErrorMessage(e))
      throw e
    } finally {
      inflight.value--
    }
  }

  const mutate = (vars: TVars) => mutateAsync(vars).catch(() => undefined)

  return { mutate, mutateAsync, pending: computed(() => inflight.value > 0), error }
}

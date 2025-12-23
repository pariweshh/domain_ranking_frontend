/**
 * =============================================================================
 * composables/useApi.ts - API Composable
 * =============================================================================
 *
 * WHAT ARE COMPOSABLES?
 * Composables are reusable functions that use Vue's Composition API.
 * They're Vue's answer to React's custom hooks.
 *
 * NEXT.JS COMPARISON:
 *
 * React custom hook:
 *   // hooks/useApi.ts
 *   export function useApi() {
 *     const fetchData = async (url) => { ... }
 *     return { fetchData }
 *   }
 *
 * Vue composable:
 *   // composables/useApi.ts
 *   export function useApi() {
 *     const fetchData = async (url) => { ... }
 *     return { fetchData }
 *   }
 *
 * Almost identical! The naming convention is different:
 * - React: hooks/useXxx.ts
 * - Vue/Nuxt: composables/useXxx.ts
 *
 * NUXT AUTO-IMPORT:
 * Files in composables/ are auto-imported!
 * You can use useApi() anywhere without importing.
 *
 * INTERVIEW TIP: "I created a useApi composable to centralize API calls.
 * Nuxt auto-imports composables, so I can use it anywhere. It uses
 * useRuntimeConfig to get the API URL, which supports both SSR and client."
 * =============================================================================
 */

import { useRuntimeConfig } from "nuxt/app"
import { type DomainRankResponse, type RankedDomain } from "~/types"

export function useApi() {
  /**
   * useRuntimeConfig - Access runtime configuration
   *
   * NEXT.JS COMPARISON:
   *   Next.js: process.env.NEXT_PUBLIC_API_URL
   *   Nuxt: useRuntimeConfig().public.apiBaseUrl
   *
   * Why useRuntimeConfig instead of process.env?
   * - Works on both server AND client
   * - Type-safe
   * - Can be changed at runtime (not just build time)
   */
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBaseUrl

  /**
   * Get the rank of a specific domain
   */
  async function getDomainRank(domain: string): Promise<DomainRankResponse> {
    const response = await $fetch<DomainRankResponse>(
      `${baseUrl}/rank/${domain}`
    )
    return response
  }

  /**
   * Get the top-ranked domains
   */
  async function getTopDomains(limit: number = 10): Promise<RankedDomain[]> {
    const response = await $fetch<RankedDomain[]>(`${baseUrl}/top`, {
      params: { limit },
    })
    return response
  }

  /**
   * Search for domains containing a query string
   */
  async function searchDomains(
    query: string,
    limit: number = 20
  ): Promise<RankedDomain[]> {
    const response = await $fetch<RankedDomain[]>(`${baseUrl}/search`, {
      params: { q: query, limit },
    })
    return response
  }

  return {
    getDomainRank,
    getTopDomains,
    searchDomains,
  }
}

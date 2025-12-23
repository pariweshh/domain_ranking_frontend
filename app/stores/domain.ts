/**
 * =============================================================================
 * stores/domain.ts - Pinia Store
 * =============================================================================
 *
 * WHAT: Centralized state management for domain data
 *
 * NEXT.JS COMPARISON:
 *
 * With Redux Toolkit:
 *   // store/domainSlice.ts
 *   const domainSlice = createSlice({
 *     name: 'domain',
 *     initialState: { topDomains: [], loading: false },
 *     reducers: { ... },
 *     extraReducers: (builder) => { ... }
 *   })
 *
 * With Pinia:
 *   export const useDomainStore = defineStore('domain', () => {
 *     const topDomains = ref([])
 *     const loading = ref(false)
 *     // ... actions directly as functions
 *   })
 *
 * Pinia is MUCH simpler:
 * - No reducers, no action types, no dispatch
 * - Just refs (state) and functions (actions)
 * - Full TypeScript support out of the box
 *
 * NUXT + PINIA:
 * The @pinia/nuxt module handles SSR hydration automatically.
 * State fetched on server is seamlessly transferred to client.
 * =============================================================================
 */
import { defineStore } from "pinia"
import { ref } from "vue"
import { type DomainRankResponse, type RankedDomain } from "~/types"
import { useApi } from "~/composables/useApi"

export const useDomainStore = defineStore("domain", () => {
  // ===========================================================================
  // STATE
  // ===========================================================================

  // Single domain lookup
  const lookupResult = ref<DomainRankResponse | null>(null)
  const lookupLoading = ref(false)
  const lookupError = ref<string | null>(null)

  // Top domains list
  const topDomains = ref<RankedDomain[]>([])
  const topDomainsLoading = ref(false)
  const topDomainsError = ref<string | null>(null)

  // Search results
  const searchResults = ref<RankedDomain[]>([])
  const searchLoading = ref(false)
  const searchError = ref<string | null>(null)
  const searchQuery = ref("")

  // ===========================================================================
  // ACTIONS
  // ===========================================================================

  /**
   * Look up a single domain's rank
   */
  async function lookupDomain(domain: string): Promise<void> {
    const api = useApi()

    lookupResult.value = null
    lookupError.value = null
    lookupLoading.value = true

    try {
      lookupResult.value = await api.getDomainRank(domain)
    } catch (err: any) {
      lookupError.value =
        err.data?.message || err.message || "Failed to look up domain"
    } finally {
      lookupLoading.value = false
    }
  }

  /**
   * Fetch top domains
   */
  async function fetchTopDomains(limit: number = 10): Promise<void> {
    const api = useApi()

    topDomainsError.value = null
    topDomainsLoading.value = true

    try {
      topDomains.value = await api.getTopDomains(limit)
    } catch (err: any) {
      topDomainsError.value =
        err.data?.message || err.message || "Failed to fetch top domains"
    } finally {
      topDomainsLoading.value = false
    }
  }

  /**
   * Search for domains
   */
  async function search(query: string, limit: number = 20): Promise<void> {
    const api = useApi()

    searchQuery.value = query
    searchError.value = null

    if (!query.trim()) {
      searchResults.value = []
      return
    }

    searchLoading.value = true

    try {
      searchResults.value = await api.searchDomains(query, limit)
    } catch (err: any) {
      searchError.value = err.data?.message || err.message || "Search failed"
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }

  /**
   * Clear search
   */
  function clearSearch(): void {
    searchQuery.value = ""
    searchResults.value = []
    searchError.value = null
  }

  /**
   * Clear lookup
   */
  function clearLookup(): void {
    lookupResult.value = null
    lookupError.value = null
  }

  // ===========================================================================
  // RETURN
  // ===========================================================================

  return {
    // State
    lookupResult,
    lookupLoading,
    lookupError,
    topDomains,
    topDomainsLoading,
    topDomainsError,
    searchResults,
    searchLoading,
    searchError,
    searchQuery,

    // Actions
    lookupDomain,
    fetchTopDomains,
    search,
    clearSearch,
    clearLookup,
  }
})

<!--
=================================================================================
components/DomainSearch.vue - Search domains by keyword
=================================================================================
-->

<template>
  <div class="domain-search card">
    <h2 class="title">
      <span class="icon">🔎</span>
      Search Domains
    </h2>

    <input
      v-model="localQuery"
      type="text"
      placeholder="Search (e.g., 'goog', 'face')"
      class="input"
    />

    <!-- Hint when empty -->
    <p v-if="!localQuery.trim()" class="hint">
      Enter a keyword to search for domains
    </p>

    <!-- Loading State -->
    <div v-else-if="store.searchLoading" class="loading">Searching...</div>

    <!-- Error State -->
    <div v-else-if="store.searchError" class="error-message">
      {{ store.searchError }}
    </div>

    <!-- No Results -->
    <p
      v-else-if="store.searchResults.length === 0 && store.searchQuery"
      class="no-results"
    >
      No domains found containing "{{ store.searchQuery }}"
    </p>

    <!-- Results List -->
    <ul v-else class="list">
      <li
        v-for="item in store.searchResults"
        :key="item.rank"
        class="list-item"
      >
        <span class="rank">#{{ item.rank.toLocaleString() }}</span>
        <span class="domain" v-html="highlightMatch(item.domain)"></span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const store = useDomainStore()
const localQuery = ref("")

// Debounce timer
let debounceTimer: ReturnType<typeof setTimeout> | null = null

// Watch query with debouncing
watch(localQuery, (newQuery) => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  if (!newQuery.trim()) {
    store.clearSearch()
    return
  }

  debounceTimer = setTimeout(() => {
    store.search(newQuery)
  }, 300)
})

// Cleanup on unmount
onUnmounted(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
})

/**
 * Highlight matching text
 */
function highlightMatch(domain: string): string {
  const query = store.searchQuery.toLowerCase()
  const index = domain.toLowerCase().indexOf(query)

  if (index === -1) return domain

  const before = domain.slice(0, index)
  const match = domain.slice(index, index + query.length)
  const after = domain.slice(index + query.length)

  return `${before}<mark>${match}</mark>${after}`
}
</script>

<style scoped>
.domain-search {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
  font-size: 1.25rem;
  color: var(--color-gray-800);
}

.icon {
  font-size: 1.5rem;
}

.hint {
  margin-top: var(--spacing-md);
  color: var(--color-gray-500);
  font-style: italic;
}

.no-results {
  margin-top: var(--spacing-md);
  color: var(--color-gray-600);
}

.list {
  list-style: none;
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
  margin-top: var(--spacing-md);
}

.list-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--color-gray-200);
}

.list-item:last-child {
  border-bottom: none;
}

.rank {
  min-width: 80px;
  font-size: 0.9rem;
  color: var(--color-primary);
  font-weight: 500;
}

.domain {
  color: var(--color-gray-800);
}
</style>

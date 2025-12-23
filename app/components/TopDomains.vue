<!--
=================================================================================
components/TopDomains.vue - Display top-ranked domains
=================================================================================
-->

<template>
  <div class="top-domains card">
    <div class="header">
      <h2 class="title">
        <span class="icon">📊</span>
        Top Domains
      </h2>

      <select v-model.number="limit" class="select" @change="handleLimitChange">
        <option :value="10">Top 10</option>
        <option :value="25">Top 25</option>
        <option :value="50">Top 50</option>
      </select>
    </div>

    <!-- Loading State -->
    <div v-if="store.topDomainsLoading" class="loading">
      Loading top domains...
    </div>

    <!-- Error State -->
    <div v-else-if="store.topDomainsError" class="error-message">
      {{ store.topDomainsError }}
    </div>

    <!-- Domains List -->
    <ul v-else class="list">
      <li v-for="item in store.topDomains" :key="item.rank" class="list-item">
        <span class="rank">{{ item.rank }}</span>
        <span class="domain">{{ item.domain }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const store = useDomainStore()
const limit = ref(10)

function handleLimitChange(): void {
  store.fetchTopDomains(limit.value)
}
</script>

<style scoped>
.top-domains {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 1.25rem;
  color: var(--color-gray-800);
  margin: 0;
}

.icon {
  font-size: 1.5rem;
}

.list {
  list-style: none;
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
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
  min-width: 45px;
  font-weight: 600;
  color: var(--color-primary);
}

.domain {
  color: var(--color-gray-800);
}
</style>

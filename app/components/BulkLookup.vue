<!--
  app/components/BulkLookup.vue - Bulk Domain Lookup with Comparison Chart
-->

<template>
  <div class="bulk-lookup card">
    <h2 class="title">
      <span class="icon">📋</span>
      Bulk Domain Lookup
    </h2>

    <p class="description">
      Enter up to 50 domains (one per line) to check their ranks and compare
      them.
    </p>

    <form @submit.prevent="handleSubmit" class="form">
      <textarea
        v-model="domainsText"
        placeholder="google.com
facebook.com
github.com
yourwebsite.com"
        class="textarea"
        :disabled="loading"
        rows="6"
      ></textarea>

      <div class="form-actions">
        <span class="domain-count">
          {{ domainCount }} domain{{ domainCount !== 1 ? "s" : "" }}
        </span>
        <button
          type="submit"
          class="btn btn-primary"
          :disabled="loading || domainCount === 0"
        >
          {{ loading ? "Checking..." : "Check Ranks" }}
        </button>
      </div>
    </form>

    <!-- Error State -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Results -->
    <div v-if="results && results.results.length > 0" class="results">
      <!-- Summary Cards -->
      <div class="summary">
        <div class="summary-item">
          <span class="summary-value">{{ results.summary.total }}</span>
          <span class="summary-label">Total</span>
        </div>
        <div class="summary-item summary-found">
          <span class="summary-value">{{ results.summary.found }}</span>
          <span class="summary-label">Found</span>
        </div>
        <div class="summary-item summary-not-found">
          <span class="summary-value">{{ results.summary.notFound }}</span>
          <span class="summary-label">Not Found</span>
        </div>
      </div>

      <!-- View Toggle -->
      <div class="view-toggle">
        <button
          @click="viewMode = 'chart'"
          :class="['toggle-btn', { active: viewMode === 'chart' }]"
        >
          📊 Chart View
        </button>
        <button
          @click="viewMode = 'table'"
          :class="['toggle-btn', { active: viewMode === 'table' }]"
        >
          📋 Table View
        </button>
      </div>

      <!-- Chart View -->
      <div v-if="viewMode === 'chart'" class="chart-view">
        <RankChart
          :domains="chartData"
          title="Domain Rank Comparison"
          :show-legend="true"
          :show-insights="true"
        />
      </div>

      <!-- Table View -->
      <div v-else class="table-view">
        <!-- Actions -->
        <div class="result-actions">
          <button @click="exportCsv" class="btn btn-secondary">
            📥 Export CSV
          </button>
          <button @click="clearResults" class="btn btn-secondary">
            🗑️ Clear
          </button>
        </div>

        <!-- Results Table -->
        <div class="table-container">
          <table class="results-table">
            <thead>
              <tr>
                <th @click="sortBy('domain')" class="sortable">
                  Domain
                  <span v-if="sortField === 'domain'">{{
                    sortDirection === "asc" ? "↑" : "↓"
                  }}</span>
                </th>
                <th @click="sortBy('rank')" class="sortable">
                  Rank
                  <span v-if="sortField === 'rank'">{{
                    sortDirection === "asc" ? "↑" : "↓"
                  }}</span>
                </th>
                <th>Tier</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in sortedResults"
                :key="item.domain"
                :class="{ 'not-found': !item.found }"
              >
                <td class="domain-cell">{{ item.domain }}</td>
                <td class="rank-cell">
                  {{
                    item.rank !== null ? "#" + item.rank.toLocaleString() : "-"
                  }}
                </td>
                <td>
                  <span
                    :class="['tier-badge', 'tier-' + item.tier.toLowerCase()]"
                  >
                    {{ item.tier }}
                  </span>
                </td>
                <td>
                  <span v-if="item.found" class="status-found">✅</span>
                  <span v-else class="status-not-found">❌</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue"

// Types
interface BulkRankItem {
  domain: string
  rank: number | null
  found: boolean
  tier: string
}

interface BulkRankResponse {
  results: BulkRankItem[]
  summary: {
    total: number
    found: number
    notFound: number
  }
}

// State
const domainsText = ref("")
const loading = ref(false)
const error = ref<string | null>(null)
const results = ref<BulkRankResponse | null>(null)
const sortField = ref<"domain" | "rank">("rank")
const sortDirection = ref<"asc" | "desc">("asc")
const viewMode = ref<"chart" | "table">("chart")

// Computed
const domainCount = computed(() => {
  const domains = domainsText.value
    .split("\n")
    .map((d) => d.trim())
    .filter((d) => d.length > 0)
  return domains.length
})

const chartData = computed(() => {
  if (!results.value) return []
  return results.value.results.map((item) => ({
    domain: item.domain,
    rank: item.rank,
    tier: item.tier,
  }))
})

const sortedResults = computed(() => {
  if (!results.value) return []

  const sorted = [...results.value.results]

  sorted.sort((a, b) => {
    if (sortField.value === "domain") {
      const comparison = a.domain.localeCompare(b.domain)
      return sortDirection.value === "asc" ? comparison : -comparison
    } else {
      if (a.rank === null && b.rank === null) return 0
      if (a.rank === null) return 1
      if (b.rank === null) return -1
      const comparison = a.rank - b.rank
      return sortDirection.value === "asc" ? comparison : -comparison
    }
  })

  return sorted
})

// Methods
async function handleSubmit(): Promise<void> {
  const domains = domainsText.value
    .split("\n")
    .map((d) => d.trim())
    .filter((d) => d.length > 0)

  if (domains.length === 0) {
    error.value = "Please enter at least one domain"
    return
  }

  if (domains.length > 50) {
    error.value = "Maximum 50 domains allowed per request"
    return
  }

  loading.value = true
  error.value = null
  results.value = null

  try {
    const config = useRuntimeConfig()
    const baseUrl = config.public.apiBaseUrl as string

    const response = await $fetch<BulkRankResponse>(`${baseUrl}/rank/bulk`, {
      method: "POST",
      body: { domains },
    })

    results.value = response
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    error.value = e.data?.message || e.message || "Failed to check domains"
  } finally {
    loading.value = false
  }
}

function sortBy(field: "domain" | "rank"): void {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc"
  } else {
    sortField.value = field
    sortDirection.value = "asc"
  }
}

function exportCsv(): void {
  if (!results.value) return

  const headers = ["Domain", "Rank", "Tier", "Found"]
  const rows = results.value.results.map((item) => [
    item.domain,
    item.rank?.toString() ?? "N/A",
    item.tier,
    item.found ? "Yes" : "No",
  ])

  const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `domain-ranks-${new Date().toISOString().split("T")[0]}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

function clearResults(): void {
  results.value = null
  domainsText.value = ""
}
</script>

<style scoped>
.bulk-lookup {
  width: 100%;
}

.title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
  font-size: 1.25rem;
  color: var(--color-gray-800);
}

.icon {
  font-size: 1.5rem;
}

.description {
  color: var(--color-gray-600);
  margin-bottom: var(--spacing-md);
  font-size: 0.9rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.textarea {
  width: 100%;
  padding: var(--spacing-md);
  border: 2px solid var(--color-gray-300);
  border-radius: var(--radius-md);
  font-family: monospace;
  font-size: 0.9rem;
  resize: vertical;
  min-height: 120px;
  transition: border-color var(--transition-fast);
}

.textarea:focus {
  outline: none;
  border-color: var(--color-primary);
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.domain-count {
  color: var(--color-gray-600);
  font-size: 0.9rem;
}

.results {
  margin-top: var(--spacing-xl);
}

.summary {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-md);
  background: var(--color-gray-50);
  border-radius: var(--radius-md);
  min-width: 80px;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gray-800);
}

.summary-found .summary-value {
  color: var(--color-success);
}

.summary-not-found .summary-value {
  color: var(--color-error);
}

.summary-label {
  font-size: 0.8rem;
  color: var(--color-gray-600);
  text-transform: uppercase;
}

.view-toggle {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
}

.toggle-btn {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 2px solid var(--color-gray-300);
  background: white;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 0.9rem;
  transition: all var(--transition-fast);
}

.toggle-btn:hover {
  border-color: var(--color-primary);
}

.toggle-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.chart-view {
  padding: var(--spacing-md);
  background: white;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-gray-200);
}

.result-actions {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.btn-secondary {
  background: var(--color-gray-200);
  color: var(--color-gray-800);
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: var(--color-gray-300);
}

.table-container {
  overflow-x: auto;
}

.results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.results-table th,
.results-table td {
  padding: var(--spacing-sm) var(--spacing-md);
  text-align: left;
  border-bottom: 1px solid var(--color-gray-200);
}

.results-table th {
  background: var(--color-gray-50);
  font-weight: 600;
  color: var(--color-gray-700);
}

.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable:hover {
  background: var(--color-gray-100);
}

.not-found {
  opacity: 0.6;
}

.domain-cell {
  font-family: monospace;
}

.rank-cell {
  font-weight: 600;
  color: var(--color-primary);
}

.tier-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.tier-elite {
  background: #fef3c7;
  color: #92400e;
}
.tier-premium {
  background: #dbeafe;
  color: #1e40af;
}
.tier-popular {
  background: #d1fae5;
  color: #065f46;
}
.tier-notable {
  background: #e0e7ff;
  color: #3730a3;
}
.tier-ranked {
  background: var(--color-gray-200);
  color: var(--color-gray-700);
}
.tier-unranked {
  background: #fee2e2;
  color: #991b1b;
}

.status-found {
  color: var(--color-success);
}

.status-not-found {
  color: var(--color-error);
}

.error-message {
  margin-top: var(--spacing-md);
}

@media (max-width: 600px) {
  .summary {
    flex-wrap: wrap;
  }

  .summary-item {
    flex: 1;
    min-width: 70px;
  }

  .view-toggle {
    flex-wrap: wrap;
  }

  .result-actions {
    flex-wrap: wrap;
  }
}
</style>

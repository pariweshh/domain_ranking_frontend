<!--
  app/components/RankChart.vue - Reusable Rank Visualization Chart
  
  A horizontal bar chart that visualizes domain rankings.
  Lower rank = longer bar (since rank #1 is the best)
  
  PROPS:
  - domains: Array of { domain, rank, tier? } objects
  - maxRank: Maximum rank to scale the chart (default: auto-calculated)
  - showLabels: Whether to show rank labels (default: true)
  
  USAGE:
  <RankChart :domains="[{ domain: 'google.com', rank: 1 }]" />
-->

<template>
  <div class="rank-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>

    <div class="chart-container">
      <!-- Chart bars -->
      <div v-for="item in sortedDomains" :key="item.domain" class="chart-row">
        <div class="chart-label">
          <span class="domain-name">{{ item.domain }}</span>
          <span
            v-if="item.tier"
            :class="['tier-badge', 'tier-' + item.tier.toLowerCase()]"
          >
            {{ item.tier }}
          </span>
        </div>

        <div class="chart-bar-container">
          <div
            class="chart-bar"
            :style="{ width: getBarWidth(item.rank) + '%' }"
            :class="getBarClass(item.rank)"
          >
            <span v-if="showLabels && item.rank !== null" class="bar-label">
              #{{ item.rank.toLocaleString() }}
            </span>
          </div>

          <!-- Show "Not Ranked" for null ranks -->
          <span v-if="item.rank === null" class="not-ranked"> Not Ranked </span>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div v-if="showLegend" class="chart-legend">
      <div class="legend-item">
        <span class="legend-color legend-elite"></span>
        <span>Elite (Top 100)</span>
      </div>
      <div class="legend-item">
        <span class="legend-color legend-premium"></span>
        <span>Premium (Top 1K)</span>
      </div>
      <div class="legend-item">
        <span class="legend-color legend-popular"></span>
        <span>Popular (Top 10K)</span>
      </div>
      <div class="legend-item">
        <span class="legend-color legend-notable"></span>
        <span>Notable (Top 100K)</span>
      </div>
      <div class="legend-item">
        <span class="legend-color legend-ranked"></span>
        <span>Ranked (Top 1M)</span>
      </div>
    </div>

    <!-- Insights -->
    <div v-if="showInsights && insights.length > 0" class="insights">
      <div v-for="(insight, index) in insights" :key="index" class="insight">
        💡 {{ insight }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"

interface ChartDomain {
  domain: string
  rank: number | null
  tier?: string
}

interface Props {
  domains: ChartDomain[]
  title?: string
  maxRank?: number
  showLabels?: boolean
  showLegend?: boolean
  showInsights?: boolean
  sortByRank?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: "",
  maxRank: 0,
  showLabels: true,
  showLegend: false,
  showInsights: true,
  sortByRank: true,
})

// Sort domains by rank (best first, unranked last)
const sortedDomains = computed(() => {
  if (!props.sortByRank) return props.domains

  return [...props.domains].sort((a, b) => {
    if (a.rank === null && b.rank === null) return 0
    if (a.rank === null) return 1
    if (b.rank === null) return -1
    return a.rank - b.rank
  })
})

// Calculate the maximum rank for scaling
const calculatedMaxRank = computed(() => {
  if (props.maxRank > 0) return props.maxRank

  const ranks = props.domains
    .map((d) => d.rank)
    .filter((r): r is number => r !== null)

  if (ranks.length === 0) return 1000000

  const max = Math.max(...ranks)

  // Round up to a nice number for better visualization
  if (max <= 100) return 100
  if (max <= 1000) return 1000
  if (max <= 10000) return 10000
  if (max <= 100000) return 100000
  return 1000000
})

// Calculate bar width (inverted - lower rank = wider bar)
function getBarWidth(rank: number | null): number {
  if (rank === null) return 0

  // Use logarithmic scale for better visualization
  // This makes the differences between low ranks more visible
  const logMax = Math.log10(calculatedMaxRank.value)
  const logRank = Math.log10(rank)

  // Invert so that rank 1 gets the longest bar
  const percentage = ((logMax - logRank) / logMax) * 100

  // Ensure minimum visibility for high ranks
  return Math.max(percentage, 5)
}

// Get bar color class based on rank
function getBarClass(rank: number | null): string {
  if (rank === null) return "bar-unranked"
  if (rank <= 100) return "bar-elite"
  if (rank <= 1000) return "bar-premium"
  if (rank <= 10000) return "bar-popular"
  if (rank <= 100000) return "bar-notable"
  return "bar-ranked"
}

// Generate insights from the data
const insights = computed(() => {
  const validDomains = props.domains.filter((d) => d.rank !== null)
  if (validDomains.length < 2) return []

  const insights: string[] = []
  const sorted = [...validDomains].sort(
    (a, b) => (a.rank as number) - (b.rank as number)
  )

  // Best and worst
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]

  if (best && worst && best.domain !== worst.domain) {
    const diff = (worst.rank as number) - (best.rank as number)
    insights.push(
      `${best.domain} ranks ${diff.toLocaleString()} positions higher than ${
        worst.domain
      }`
    )
  }

  // Count by tier
  const tierCounts: Record<string, number> = {}
  props.domains.forEach((d) => {
    const tier = d.tier || getTierFromRank(d.rank)
    tierCounts[tier] = (tierCounts[tier] || 0) + 1
  })

  const eliteCount = tierCounts["Elite"] || 0
  if (eliteCount > 0) {
    insights.push(
      `${eliteCount} domain${
        eliteCount > 1 ? "s are" : " is"
      } in the Elite tier (Top 100)`
    )
  }

  return insights.slice(0, 2) // Limit to 2 insights
})

function getTierFromRank(rank: number | null): string {
  if (rank === null) return "Unranked"
  if (rank <= 100) return "Elite"
  if (rank <= 1000) return "Premium"
  if (rank <= 10000) return "Popular"
  if (rank <= 100000) return "Notable"
  return "Ranked"
}
</script>

<style scoped>
.rank-chart {
  width: 100%;
}

.chart-title {
  font-weight: 600;
  color: var(--color-gray-800);
  margin-bottom: var(--spacing-md);
  font-size: 1rem;
}

.chart-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.chart-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.chart-label {
  min-width: 150px;
  max-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.domain-name {
  font-family: monospace;
  font-size: 0.85rem;
  color: var(--color-gray-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tier-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  width: fit-content;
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

.chart-bar-container {
  flex: 1;
  height: 28px;
  background: var(--color-gray-100);
  border-radius: var(--radius-sm);
  position: relative;
  overflow: hidden;
}

.chart-bar {
  height: 100%;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: var(--spacing-sm);
  transition: width 0.5s ease-out;
  min-width: fit-content;
}

.bar-elite {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
}
.bar-premium {
  background: linear-gradient(90deg, #3b82f6, #60a5fa);
}
.bar-popular {
  background: linear-gradient(90deg, #10b981, #34d399);
}
.bar-notable {
  background: linear-gradient(90deg, #6366f1, #818cf8);
}
.bar-ranked {
  background: linear-gradient(90deg, #6b7280, #9ca3af);
}
.bar-unranked {
  background: var(--color-gray-200);
}

.bar-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  white-space: nowrap;
}

.not-ranked {
  position: absolute;
  left: var(--spacing-sm);
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  color: var(--color-gray-500);
  font-style: italic;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-gray-200);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 0.75rem;
  color: var(--color-gray-600);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-elite {
  background: #f59e0b;
}
.legend-premium {
  background: #3b82f6;
}
.legend-popular {
  background: #10b981;
}
.legend-notable {
  background: #6366f1;
}
.legend-ranked {
  background: #6b7280;
}

.insights {
  margin-top: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-gray-50);
  border-radius: var(--radius-md);
}

.insight {
  font-size: 0.85rem;
  color: var(--color-gray-700);
  padding: var(--spacing-xs) 0;
}

.insight:not(:last-child) {
  border-bottom: 1px solid var(--color-gray-200);
  margin-bottom: var(--spacing-xs);
}

@media (max-width: 600px) {
  .chart-label {
    min-width: 100px;
    max-width: 100px;
  }

  .domain-name {
    font-size: 0.75rem;
  }

  .chart-legend {
    gap: var(--spacing-sm);
  }

  .legend-item {
    font-size: 0.7rem;
  }
}
</style>

<!--
  app/components/DomainLookup.vue - Look up a domain's rank with visualization
-->

<template>
  <div class="domain-lookup card">
    <h2 class="title">
      <span class="icon">🔍</span>
      Look Up Domain Rank
    </h2>

    <form @submit.prevent="handleSubmit" class="form">
      <input
        v-model="domain"
        type="text"
        placeholder="Enter domain (e.g., google.com)"
        class="input"
        :disabled="store.lookupLoading"
      />

      <button
        type="submit"
        class="btn btn-primary"
        :disabled="store.lookupLoading || !domain.trim()"
      >
        {{ store.lookupLoading ? "Searching..." : "Search" }}
      </button>
    </form>

    <!-- Error State -->
    <div v-if="store.lookupError" class="error-message">
      {{ store.lookupError }}
    </div>

    <!-- Result State -->
    <div v-else-if="store.lookupResult" class="result">
      <!-- Main Result Display -->
      <div class="result-header">
        <template v-if="store.lookupResult.rank !== null">
          <span class="result-domain">{{ store.lookupResult.domain }}</span>
          is ranked
          <span class="result-rank"
            >#{{ store.lookupResult.rank.toLocaleString() }}</span
          >
        </template>
        <template v-else>
          <span class="result-domain">{{ store.lookupResult.domain }}</span>
          <span class="result-not-found"
            >is not in the top 1 million domains</span
          >
        </template>
      </div>

      <!-- Tier Badge -->
      <div class="tier-display">
        <span
          :class="[
            'tier-badge',
            'tier-' + getTier(store.lookupResult.rank).toLowerCase(),
          ]"
        >
          {{ getTier(store.lookupResult.rank) }}
        </span>
        <span class="tier-description">{{
          getTierDescription(store.lookupResult.rank)
        }}</span>
      </div>

      <!-- Visual Rank Indicator -->
      <div v-if="store.lookupResult.rank !== null" class="rank-visual">
        <div class="rank-scale">
          <div class="scale-labels">
            <span>#1</span>
            <span>#100</span>
            <span>#10K</span>
            <span>#100K</span>
            <span>#1M</span>
          </div>
          <div class="scale-bar">
            <div
              class="scale-marker"
              :style="{
                left: getMarkerPosition(store.lookupResult.rank) + '%',
              }"
            >
              <div class="marker-dot"></div>
              <div class="marker-label">
                #{{ store.lookupResult.rank.toLocaleString() }}
              </div>
            </div>
          </div>
          <div class="scale-tiers">
            <div class="tier-segment tier-elite-bg" style="width: 2%"></div>
            <div class="tier-segment tier-premium-bg" style="width: 8%"></div>
            <div class="tier-segment tier-popular-bg" style="width: 20%"></div>
            <div class="tier-segment tier-notable-bg" style="width: 30%"></div>
            <div class="tier-segment tier-ranked-bg" style="width: 40%"></div>
          </div>
        </div>
      </div>

      <!-- Comparison info -->
      <div v-if="store.lookupResult.rank !== null" class="comparison-info">
        <p>
          <strong>{{ store.lookupResult.domain }}</strong> is more popular than
          <strong>{{ getPercentileBetter(store.lookupResult.rank) }}%</strong>
          of the top 1 million websites.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue"
import { useDomainStore } from "@/stores/domain"

const store = useDomainStore()
const domain = ref("")

async function handleSubmit(): Promise<void> {
  const trimmed = domain.value.trim()
  if (!trimmed) return
  await store.lookupDomain(trimmed)
}

function getTier(rank: number | null): string {
  if (rank === null) return "Unranked"
  if (rank <= 100) return "Elite"
  if (rank <= 1000) return "Premium"
  if (rank <= 10000) return "Popular"
  if (rank <= 100000) return "Notable"
  return "Ranked"
}

function getTierDescription(rank: number | null): string {
  if (rank === null) return "This domain is not in the top 1 million websites"
  if (rank <= 100) return "Among the top 100 most visited websites globally"
  if (rank <= 1000) return "Among the top 1,000 most visited websites"
  if (rank <= 10000) return "Among the top 10,000 most visited websites"
  if (rank <= 100000) return "Among the top 100,000 most visited websites"
  return "Within the top 1 million websites"
}

function getMarkerPosition(rank: number): number {
  // Use logarithmic scale for better visualization
  // Map rank 1 to 0%, rank 1,000,000 to 100%
  const logRank = Math.log10(rank)
  const logMax = Math.log10(1000000) // 6
  return (logRank / logMax) * 100
}

function getPercentileBetter(rank: number): string {
  const percentile = ((1000000 - rank) / 1000000) * 100
  return percentile.toFixed(2)
}
</script>

<style scoped>
.domain-lookup {
  width: 100%;
}

.title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  font-size: 1.25rem;
  color: var(--color-gray-800);
}

.icon {
  font-size: 1.5rem;
}

.form {
  display: flex;
  gap: var(--spacing-sm);
}

.form .input {
  flex: 1;
}

.form .btn {
  white-space: nowrap;
}

.result {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-lg);
  background: var(--color-gray-50);
  border-radius: var(--radius-md);
}

.result-header {
  font-size: 1.2rem;
  text-align: center;
  margin-bottom: var(--spacing-md);
}

.result-domain {
  font-weight: 600;
  color: var(--color-primary);
}

.result-rank {
  font-weight: 700;
  color: var(--color-success);
  font-size: 1.4rem;
}

.result-not-found {
  color: var(--color-gray-600);
}

.tier-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-lg);
}

.tier-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: 0.85rem;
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

.tier-description {
  font-size: 0.85rem;
  color: var(--color-gray-600);
  text-align: center;
}

.rank-visual {
  margin: var(--spacing-lg) 0;
}

.rank-scale {
  position: relative;
}

.scale-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  color: var(--color-gray-500);
  margin-bottom: 4px;
}

.scale-bar {
  height: 8px;
  background: var(--color-gray-200);
  border-radius: var(--radius-full);
  position: relative;
  margin-bottom: 4px;
}

.scale-tiers {
  display: flex;
  height: 4px;
  border-radius: var(--radius-full);
  overflow: hidden;
}

.tier-segment {
  height: 100%;
}

.tier-elite-bg {
  background: #f59e0b;
}
.tier-premium-bg {
  background: #3b82f6;
}
.tier-popular-bg {
  background: #10b981;
}
.tier-notable-bg {
  background: #6366f1;
}
.tier-ranked-bg {
  background: #9ca3af;
}

.scale-marker {
  position: absolute;
  top: -8px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.marker-dot {
  width: 16px;
  height: 16px;
  background: var(--color-primary);
  border: 3px solid white;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.marker-label {
  margin-top: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-primary);
  white-space: nowrap;
}

.comparison-info {
  margin-top: var(--spacing-md);
  padding: var(--spacing-md);
  background: white;
  border-radius: var(--radius-md);
  text-align: center;
}

.comparison-info p {
  font-size: 0.9rem;
  color: var(--color-gray-700);
  margin: 0;
}

.error-message {
  margin-top: var(--spacing-md);
}

@media (max-width: 500px) {
  .form {
    flex-direction: column;
  }

  .form .btn {
    width: 100%;
  }

  .scale-labels {
    font-size: 0.6rem;
  }
}
</style>

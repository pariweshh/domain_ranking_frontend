<!--
  app/pages/index.vue - Home Page (route: /)
-->

<template>
  <div class="home container">
    <!-- Domain Lookup Section -->
    <section class="section">
      <DomainLookup />
    </section>

    <!-- Two Column Grid: Top Domains & Search -->
    <section class="section grid-two-columns">
      <TopDomains />
      <DomainSearch />
    </section>

    <!-- Bulk Lookup Section (Full Width) -->
    <section class="section">
      <BulkLookup />
    </section>
  </div>
</template>

<script setup lang="ts">
import { useDomainStore } from "@/stores/domain"

useSeoMeta({
  title: "Home",
  description: "Check where any website ranks among the top 1 million domains",
  ogTitle: "Domain Ranking - Check Website Popularity",
  ogDescription:
    "Find out how popular any website is with our domain ranking tool",
})

const store = useDomainStore()

// Fetch initial data (runs on server during SSR)
await store.fetchTopDomains(10)
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.section {
  width: 100%;
}

.grid-two-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-xl);
}

@media (max-width: 900px) {
  .grid-two-columns {
    grid-template-columns: 1fr;
  }
}
</style>

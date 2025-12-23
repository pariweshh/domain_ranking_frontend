<!--
  app/layouts/default.vue - Default Layout with Header & Footer
-->

<template>
  <div class="layout">
    <!-- Header -->
    <header class="header">
      <div class="header-content container">
        <NuxtLink to="/" class="logo">
          <span class="logo-icon">🌐</span>
          <span class="logo-text">Domain Ranking</span>
        </NuxtLink>
        <p class="tagline">
          Check where any website ranks among the top 1 million domains
        </p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <p>
          Data from
          <a href="https://tranco-list.eu" target="_blank" rel="noopener"
            >Tranco List</a
          >
          • Built with Nuxt + NestJS
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(
    135deg,
    var(--color-primary) 0%,
    var(--color-primary-dark) 100%
  );
  color: var(--color-white);
  padding: var(--spacing-xl) 0;
}

.header-content {
  text-align: center;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  color: var(--color-white);
  font-size: 1.75rem;
  font-weight: 700;
  text-decoration: none;
}

.logo:hover {
  color: var(--color-white);
  opacity: 0.9;
}

.logo-icon {
  font-size: 2rem;
}

.tagline {
  margin-top: var(--spacing-sm);
  opacity: 0.9;
  font-size: 1rem;
}

.main {
  flex: 1;
  padding: var(--spacing-xl) 0;
}

.footer {
  background: var(--color-gray-900);
  color: var(--color-white);
  padding: var(--spacing-lg) 0;
  text-align: center;
}

.footer a {
  color: var(--color-primary);
}

@media (max-width: 640px) {
  .header {
    padding: var(--spacing-lg) 0;
  }

  .logo {
    font-size: 1.5rem;
  }

  .tagline {
    font-size: 0.9rem;
  }
}
</style>

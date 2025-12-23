<!--
=================================================================================
app.vue - Root Application Component
=================================================================================

WHAT: The root component of your Nuxt application

NEXT.JS COMPARISON:
This is similar to app/layout.tsx in Next.js App Router.
It wraps everything and is where you put <NuxtLayout> and <NuxtPage>.

KEY COMPONENTS:
- <NuxtLayout> - Renders the current layout (from layouts/ folder)
- <NuxtPage> - Renders the current page (from pages/ folder)

Think of it as:
  <NuxtLayout>  = the frame (header, footer)
    <NuxtPage>  = the content (actual page)
  </NuxtLayout>
=================================================================================
-->

<template>
  <!--
    NuxtLayout wraps NuxtPage with the appropriate layout.
    By default, it uses layouts/default.vue
  -->
  <NuxtLayout>
    <!--
      NuxtPage renders the current route's page component.

      NEXT.JS COMPARISON:
        Next.js: {children} in layout.tsx
        Nuxt: <NuxtPage /> in app.vue inside <NuxtLayout>
    -->
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
useHead({
  htmlAttrs: {
    lang: "en",
  },
})
// app.vue is mostly structural
// Global setup logic can go here if needed
</script>

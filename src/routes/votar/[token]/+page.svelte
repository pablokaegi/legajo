<script lang="ts">
  import KioskoVotacion from '$lib/components/KioskoVotacion.svelte';
  import { page } from '$app/state';
  import type { PageProps } from './$types';
  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>Votación individual</title>
  <meta name="referrer" content="strict-origin" />
</svelte:head>

<div class="min-h-screen bg-gray-50 px-4 py-6">
  {#key page.url.pathname + page.url.search}
    <KioskoVotacion {...data} action={page.url.pathname + page.url.search} {form} />
  {/key}
</div>

<template>
  <div />
</template>

<script setup lang="ts">
// L'accueil, c'est le catalogue des champions. La redirection se fait dans un middleware, avant l'affichage de la page :
// la faire dans le setup, pendant la transition de page, laissait la fenêtre vide et bloquait la navigation.
definePageMeta({middleware: () => navigateTo('/champions', {replace: true})});
</script>

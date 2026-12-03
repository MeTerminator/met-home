<template>
  <div class="rounded__div__down" aria-hidden="true"></div>
  <div class="rounded__div__up" aria-hidden="true"></div>
</template>

<style scoped>
/* Only paint the outgoing section around the curve. The incoming section
   stays visible through the center, including its actual background. */
.rounded__div__down {
  mask-image: radial-gradient(ellipse 75% 387.5% at 50% 387.5%, transparent 99.9%, black 100%);
}

.rounded__div__up {
  mask-image: radial-gradient(ellipse 75% 387.5% at 50% -287.5%, transparent 99.9%, black 100%);
}
</style>

<script setup>
defineProps({
  label: String,
  value: [Number, String],
  color: { type: String, default: 'blue' }
})
</script>

<template>
  <div :class="['stat-card', `card-${color}`]">
    <div class="stat-body">
      <div class="stat-value">{{ value }}</div>
      <div class="stat-label">{{ label }}</div>
    </div>
  </div>
</template>

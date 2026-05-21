<script setup>
import { ref, watch } from 'vue'
import { fetchStats, fetchTrend } from '../api/review'
import StatCard from '../components/StatCard.vue'
import TrendChart from '../components/TrendChart.vue'
import dayjs from 'dayjs'

const props = defineProps({ projectId: String })

const loading = ref(false)
const error = ref(null)
const stats = ref(null)
const trend = ref([])
const dateRange = ref({ from: dayjs().subtract(30, 'day').format('YYYY-MM-DD'), to: dayjs().format('YYYY-MM-DD') })

async function loadStats() {
  if (!props.projectId) return
  loading.value = true
  error.value = null
  try {
    const [s, t] = await Promise.all([
      fetchStats(props.projectId, dateRange.value.from, dateRange.value.to),
      fetchTrend(props.projectId, 30)
    ])
    stats.value = s
    trend.value = t
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

watch(() => props.projectId, loadStats, { immediate: true })
</script>

<template>
  <div class="dashboard">
    <div v-if="!projectId" class="empty-state">
      <h2>请先选择项目</h2>
      <p>前往「我的项目」选择一个项目查看审查数据</p>
      <router-link to="/projects" class="btn-link">查看项目列表</router-link>
    </div>

    <div v-else-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-retry" @click="loadStats">重试</button>
    </div>

    <template v-else-if="stats">
      <section class="stats-grid">
        <StatCard label="审查总数" :value="stats.totalReviews" color="blue" />
        <StatCard label="阻断问题" :value="stats.blockingReviews" color="red" />
        <StatCard label="严重" :value="stats.totalCritical" color="critical" />
        <StatCard label="警告" :value="stats.totalWarning" color="warning" />
        <StatCard label="建议" :value="stats.totalSuggestion" color="success" />
        <StatCard label="平均耗时" :value="(stats.avgDurationMs / 1000).toFixed(1) + 's'" color="purple" />
      </section>

      <section class="chart-section">
        <TrendChart :data="trend" />
      </section>
    </template>
  </div>
</template>

<style scoped>
.btn-link {
  display: inline-block; margin-top: 12px; padding: 8px 20px;
  background: #6366f1; color: #fff; border-radius: 8px;
  text-decoration: none; font-size: 14px;
}
.btn-link:hover { opacity: 0.9; }
</style>

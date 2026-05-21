<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js'
import dayjs from 'dayjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const props = defineProps({ data: { type: Array, default: () => [] } })

const chartData = computed(() => {
  const records = props.data || []
  return {
    labels: records.map(r => dayjs(r.createdAt).format('MM-DD')),
    datasets: [
      {
        label: '严重',
        data: records.map(r => r.criticalCount),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.1)',
        tension: 0.3, fill: true
      },
      {
        label: '警告',
        data: records.map(r => r.warningCount),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.1)',
        tension: 0.3, fill: true
      },
      {
        label: '建议',
        data: records.map(r => r.suggestionCount),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        tension: 0.3, fill: true
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { intersect: false, mode: 'index' },
  plugins: {
    legend: { position: 'bottom', labels: { usePointStyle: true, padding: 24 } },
    title: { display: true, text: '审查趋势 (近30天)', font: { size: 16 }, padding: { bottom: 24 } }
  },
  scales: {
    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#e5e7eb' } },
    x: { grid: { display: false } }
  }
}
</script>

<template>
  <div class="chart-container">
    <div v-if="!data || data.length === 0" class="chart-empty">暂无趋势数据</div>
    <Line v-else :data="chartData" :options="chartOptions" />
  </div>
</template>

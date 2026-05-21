<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { fetchReviews } from '../api/review'
import dayjs from 'dayjs'

const props = defineProps({ projectId: String })
const router = useRouter()

const loading = ref(false)
const error = ref(null)
const reviews = ref([])
const page = ref(0)
const totalPages = ref(1)
const totalElements = ref(0)

const pageSize = 20

async function loadReviews() {
  if (!props.projectId) return
  loading.value = true
  error.value = null
  try {
    const data = await fetchReviews(props.projectId, page.value, pageSize)
    reviews.value = data.records || []
    totalPages.value = data.pages || 1
    totalElements.value = data.total || 0
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

watch(() => [props.projectId, page.value], loadReviews, { immediate: true })

function goToPage(p) {
  if (p >= 0 && p < totalPages.value) page.value = p
}

function viewDetail(id) {
  router.push({ name: 'ReviewDetail', params: { id }, query: { projectId: props.projectId } })
}

const statusLabel = (s) => ({ COMPLETED: '已完成', FAILED: '失败', PARTIAL: '部分完成', IN_PROGRESS: '进行中', PENDING: '等待中' }[s] || s)
const statusClass = (s) => ({ COMPLETED: 'ok', FAILED: 'fail', PARTIAL: 'warn', IN_PROGRESS: 'info', PENDING: 'muted' }[s] || 'muted')
</script>

<template>
  <div class="review-list-page">
    <div v-if="!projectId" class="empty-state">
      <h2>审查记录</h2>
      <p>请先选择一个项目</p>
    </div>

    <div v-else-if="loading" class="loading-state"><div class="spinner"></div></div>
    <div v-else-if="error" class="error-state"><p>{{ error }}</p><button class="btn-retry" @click="loadReviews">重试</button></div>

    <template v-else>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Commit</th>
              <th>分支</th>
              <th>文件</th>
              <th>严重</th>
              <th>警告</th>
              <th>建议</th>
              <th>耗时</th>
              <th>状态</th>
              <th>时间</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in reviews" :key="r.id" @click="viewDetail(r.id)" class="clickable-row">
              <td class="cell-id">#{{ r.id }}</td>
              <td class="cell-sha"><code>{{ (r.commitSha || '').substring(0, 8) }}</code></td>
              <td>{{ r.sourceBranch || '-' }} → {{ r.targetBranch || '-' }}</td>
              <td>{{ r.reviewedFiles }}/{{ r.totalFiles }}</td>
              <td class="cell-critical">{{ r.criticalCount }}</td>
              <td class="cell-warning">{{ r.warningCount }}</td>
              <td class="cell-suggestion">{{ r.suggestionCount }}</td>
              <td>{{ (r.durationMs / 1000).toFixed(1) }}s</td>
              <td><span :class="['status-tag', statusClass(r.reviewStatus)]">{{ statusLabel(r.reviewStatus) }}</span></td>
              <td>{{ dayjs(r.createdAt).format('MM-DD HH:mm') }}</td>
              <td><span class="link-hint">详情</span></td>
            </tr>
            <tr v-if="reviews.length === 0">
              <td colspan="11" class="empty-cell">暂无审查记录</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination" v-if="totalPages > 1">
        <button :disabled="page === 0" @click="goToPage(page - 1)">上一页</button>
        <span>第 {{ page + 1 }} / {{ totalPages }} 页 (共 {{ totalElements }} 条)</span>
        <button :disabled="page >= totalPages - 1" @click="goToPage(page + 1)">下一页</button>
      </div>
    </template>
  </div>
</template>

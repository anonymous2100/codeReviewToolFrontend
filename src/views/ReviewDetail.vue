<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { fetchReviewDetail } from '../api/review'
import IssueList from '../components/IssueList.vue'
import dayjs from 'dayjs'

const route = useRoute()
const loading = ref(false)
const error = ref(null)
const review = ref(null)
const expandedFiles = ref({})

async function load() {
  loading.value = true
  error.value = null
  try {
    review.value = await fetchReviewDetail(route.params.id)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

const severityLabel = computed(() => {
  if (!review.value) return ''
  if (review.value.hasBlocking) return '存在阻断问题'
  if (review.value.criticalCount > 0) return '包含严重问题'
  if (review.value.warningCount > 0) return '包含警告'
  return '无严重问题'
})

const severityClass = computed(() => {
  if (!review.value) return ''
  if (review.value.hasBlocking || review.value.criticalCount > 0) return 'critical'
  if (review.value.warningCount > 0) return 'warning'
  return 'ok'
})

function toggleFile(idx) {
  expandedFiles.value[idx] = !expandedFiles.value[idx]
}

function computeLang(filePath) {
  if (!filePath) return ''
  if (filePath.endsWith('.java')) return 'java'
  if (filePath.endsWith('.xml') || filePath.endsWith('.properties')) return 'xml'
  if (filePath.endsWith('.sql')) return 'sql'
  return ''
}

function parseSideBySide(diff) {
  if (!diff) return []
  const lines = diff.split('\n')
  const result = []

  let oldNum = 0, newNum = 0

  for (const line of lines) {
    if (line.startsWith('@@')) {
      const m = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/)
      oldNum = m ? parseInt(m[1]) : oldNum
      newNum = m ? parseInt(m[2]) : newNum
      result.push({
        left: { text: line, type: 'hunk', num: '' },
        right: { text: line, type: 'hunk', num: '' }
      })
      continue
    }
    if (line.startsWith('+')) {
      result.push({
        left: { text: '', type: 'empty', num: '' },
        right: { text: line, type: 'add', num: newNum++ }
      })
    } else if (line.startsWith('-')) {
      result.push({
        left: { text: line, type: 'remove', num: oldNum++ },
        right: { text: '', type: 'empty', num: '' }
      })
    } else {
      result.push({
        left: { text: line, type: 'ctx', num: oldNum++ },
        right: { text: line, type: 'ctx', num: newNum++ }
      })
    }
  }
  return result
}
</script>

<template>
  <div class="review-detail-page">
    <div v-if="loading" class="loading-state"><div class="spinner"></div></div>
    <div v-else-if="error" class="error-state"><p>{{ error }}</p><button class="btn-retry" @click="load">重试</button></div>

    <template v-else-if="review">
      <div class="detail-header">
        <router-link to="/reviews" class="back-link">返回列表</router-link>
        <div class="detail-meta">
          <h2>审查报告 #{{ review.id }}</h2>
          <div class="meta-tags">
            <span :class="['severity-badge', severityClass]">{{ severityLabel }}</span>
            <span class="meta-tag">Commit: <code>{{ (review.commitSha || '').substring(0, 8) }}</code></span>
            <span class="meta-tag">分支: {{ review.sourceBranch || '-' }} → {{ review.targetBranch || '-' }}</span>
            <span class="meta-tag">文件: {{ review.reviewedFiles }}/{{ review.totalFiles }}</span>
            <span class="meta-tag">耗时: {{ (review.durationMs / 1000).toFixed(1) }}s</span>
            <span class="meta-tag">{{ dayjs(review.createdAt).format('YYYY-MM-DD HH:mm:ss') }}</span>
          </div>
        </div>
      </div>

      <div class="issue-summary-bar">
        <div class="summary-item critical">
          <span class="summary-count">{{ review.criticalCount }}</span>
          <span class="summary-label">严重</span>
        </div>
        <div class="summary-item warning">
          <span class="summary-count">{{ review.warningCount }}</span>
          <span class="summary-label">警告</span>
        </div>
        <div class="summary-item suggestion">
          <span class="summary-count">{{ review.suggestionCount }}</span>
          <span class="summary-label">建议</span>
        </div>
      </div>

      <div class="file-details" v-if="review.fileDetails">
        <div v-for="(fd, idx) in review.fileDetails" :key="fd.id || idx" class="file-card">
          <div class="file-card-header" @click="toggleFile(idx)">
            <span class="file-index">#{{ idx + 1 }}</span>
            <span class="file-path">{{ fd.filePath }}</span>
            <span v-if="fd.isSkipped" class="skip-tag">已跳过</span>
            <span class="file-lines" v-if="!fd.isSkipped">+{{ fd.addedLines }} -{{ fd.removedLines }}</span>
            <span class="expand-icon">{{ expandedFiles[idx] ? '收起' : '展开' }} 代码变更</span>
          </div>

          <div v-if="expandedFiles[idx] && fd.diffContent" class="diff-view">
            <div class="diff-header">
              <span class="diff-panel-label old">原文件</span>
              <span class="diff-panel-label new">新文件</span>
            </div>
            <div v-for="(row, ri) in parseSideBySide(fd.diffContent)" :key="ri" :class="['diff-row', row.left.type === 'hunk' ? 'diff-hunk' : '']">
              <div :class="['diff-cell', 'diff-cell-left', row.left.type]">
                <span class="cell-num">{{ row.left.num }}</span>
                <span class="cell-marker">{{ row.left.type === 'remove' ? '-' : (row.left.type === 'empty' ? '' : ' ') }}</span>
                <span class="cell-text">{{ row.left.text }}</span>
              </div>
              <div :class="['diff-cell', 'diff-cell-right', row.right.type]">
                <span class="cell-num">{{ row.right.num }}</span>
                <span class="cell-marker">{{ row.right.type === 'add' ? '+' : (row.right.type === 'empty' ? '' : ' ') }}</span>
                <span class="cell-text">{{ row.right.text }}</span>
              </div>
            </div>
          </div>

          <div class="file-card-body" v-if="!fd.isSkipped">
            <IssueList :issuesJson="fd.issuesJson" :summary="fd.summary" />
          </div>
        </div>
        <div v-if="!review.fileDetails || review.fileDetails.length === 0" class="empty-cell">
          暂无文件详情
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.file-card-header {
  display: flex; align-items: center; gap: 10px; padding: 12px 16px;
  cursor: pointer; user-select: none;
}
.file-card-header:hover { background: #f9fafb; }
.expand-icon { margin-left: auto; font-size: 12px; color: #6366f1; white-space: nowrap; }

.diff-view {
  border-top: 1px solid #e5e7eb;
  font-family: 'Consolas','Monaco','Courier New',monospace; font-size: 13px; line-height: 1.5;
}
.diff-header {
  display: flex; padding: 6px 0; background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
}
.diff-panel-label {
  flex: 1; text-align: center; font-size: 12px; font-weight: 600; color: #6b7280;
  padding: 2px 0;
}
.diff-panel-label.old { border-right: 1px solid #e5e7eb; }

.diff-row { display: flex; min-height: 22px; }
.diff-row.diff-hunk { background: #eef2ff; }
.diff-cell {
  flex: 1; display: flex; align-items: stretch;
  min-width: 0; white-space: pre;
}
.diff-cell-left { border-right: 1px solid #e5e7eb; }

.cell-num {
  width: 44px; flex-shrink: 0; text-align: right; padding-right: 6px;
  color: #9ca3af; font-size: 12px; user-select: none;
  background: #f9fafb;
}
.cell-marker {
  width: 14px; flex-shrink: 0; text-align: center;
  color: #9ca3af; font-size: 12px;
}
.cell-text {
  flex: 1; padding-left: 6px; overflow: hidden;
}
.diff-cell.add { background: #ecfdf5; }
.diff-cell.add .cell-text { color: #065f46; }
.diff-cell.remove { background: #fef2f2; }
.diff-cell.remove .cell-text { color: #991b1b; }
.diff-cell.ctx { color: #374151; }
.diff-cell.empty { background: #fafafa; }
.diff-hunk .cell-text { color: #4338ca; font-weight: 500; }
.diff-hunk .cell-num { background: #eef2ff; }
</style>

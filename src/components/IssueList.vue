<script setup>
import { computed } from 'vue'

const props = defineProps({
  issuesJson: String,
  summary: String
})

const parsed = computed(() => {
  if (!props.issuesJson) return { security: [], performance: [], codeStyle: [] }
  try {
    const obj = JSON.parse(props.issuesJson)
    return {
      security: obj.security || [],
      performance: obj.performance || [],
      codeStyle: obj.codeStyle || []
    }
  } catch {
    return { security: [], performance: [], codeStyle: [] }
  }
})

const totalIssues = computed(() =>
  parsed.value.security.length + parsed.value.performance.length + parsed.value.codeStyle.length
)

function severityClass(s) {
  return { CRITICAL: 'critical', WARNING: 'warning', SUGGESTION: 'suggestion' }[s] || 'muted'
}

function severityLabel(s) {
  return { CRITICAL: '严重', WARNING: '警告', SUGGESTION: '建议' }[s] || '未知'
}

function categoryLabel(c) {
  return { security: '[安全] 安全漏洞', performance: '[性能] 性能隐患', codeStyle: '[规范] 编码规范' }[c] || c
}
</script>

<template>
  <div class="issue-list">
    <div v-if="summary" class="file-summary">{{ summary }}</div>

    <div v-if="totalIssues === 0" class="no-issues">无问题</div>

    <div v-for="(cat) in ['security', 'performance', 'codeStyle']" :key="cat">
      <template v-if="parsed[cat].length > 0">
        <div class="issue-category">{{ categoryLabel(cat) }}</div>
        <div
          v-for="(issue, i) in parsed[cat]"
          :key="i"
          :class="['issue-item', severityClass(issue.severity)]"
        >
          <div class="issue-header">
            <span :class="['severity-tag', severityClass(issue.severity)]">{{ severityLabel(issue.severity) }}</span>
            <span class="issue-line">L{{ issue.lineNumber }}</span>
            <span class="issue-desc">{{ issue.description }}</span>
          </div>
          <div class="issue-suggestion" v-if="issue.suggestion">
            → {{ issue.suggestion }}
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

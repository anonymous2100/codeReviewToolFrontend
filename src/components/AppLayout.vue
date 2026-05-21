<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const projectId = ref('')
const submittedProjectId = ref('')

const navItems = [
  { path: '/projects', label: '我的项目' },
  { path: '/dashboard', label: '仪表盘' },
  { path: '/reviews', label: '审查记录' }
]

const isActive = (path) => route.path === path
const pageTitle = computed(() => route.meta?.title || 'Code Review Bot')

watch(() => route.query.projectId, (id) => {
  if (id) {
    submittedProjectId.value = id
    projectId.value = id
  }
}, { immediate: true })

function onSelectProject(id) {
  submittedProjectId.value = id
  projectId.value = id
  router.push({ path: '/dashboard', query: { projectId: id } })
}

function navigate(path) {
  const query = submittedProjectId.value ? { projectId: submittedProjectId.value } : {}
  router.push({ path, query })
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-logo">RB</div>
        <div>
          <div class="brand-name">Review Bot</div>
          <div class="brand-sub">代码审查面板</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <a
          v-for="item in navItems"
          :key="item.path"
          :class="['nav-item', { active: isActive(item.path) }]"
          @click.prevent="navigate(item.path)"
          href="#"
        >
          <span class="nav-label">{{ item.label }}</span>
        </a>
      </nav>

      <div class="sidebar-project" v-if="submittedProjectId">
        <div class="project-tag">
          <span class="project-tag-label">项目</span>
          <span class="project-tag-id">#{{ submittedProjectId }}</span>
        </div>
        <button class="btn-change" @click="router.push('/projects')" title="切换项目">切换</button>
      </div>

      <div class="sidebar-footer">
        <div class="status-dot online"></div>
        <span>后端服务已连接</span>
      </div>
    </aside>

    <main class="main-content">
      <header class="content-header">
        <h1 class="page-title">{{ pageTitle }}</h1>
      </header>
      <div class="content-body">
        <router-view :projectId="submittedProjectId" @select-project="onSelectProject" :key="$route.fullPath" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.sidebar-project {
  padding: 12px 16px; margin: 0 12px; border-radius: 8px;
  background: rgba(99,102,241,0.1); display: flex;
  align-items: center; justify-content: space-between; gap: 8px;
}
.project-tag { display: flex; align-items: center; gap: 6px; min-width: 0; }
.project-tag-label {
  font-size: 10px; background: #6366f1; color: #fff;
  padding: 1px 6px; border-radius: 3px; font-weight: 600;
}
.project-tag-id { font-size: 13px; font-weight: 500; color: #4338ca; }
.btn-change {
  font-size: 12px; padding: 3px 10px; border-radius: 4px;
  border: 1px solid #c7d2fe; background: transparent;
  color: #4338ca; cursor: pointer; white-space: nowrap;
}
.btn-change:hover { background: #e0e7ff; }
</style>

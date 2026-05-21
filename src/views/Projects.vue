<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchProjects } from '../api/review'

const emit = defineEmits(['select-project'])
const router = useRouter()

const loading = ref(false)
const error = ref(null)
const projects = ref([])

async function loadProjects() {
  loading.value = true
  error.value = null
  try {
    projects.value = await fetchProjects()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(loadProjects)

function selectProject(project) {
  emit('select-project', String(project.id))
}

function viewReviews(projectId) {
  router.push({ path: '/reviews', query: { projectId } })
}
</script>

<template>
  <div class="projects-page">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载项目列表...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-retry" @click="loadProjects">重试</button>
    </div>

    <template v-else>
      <div class="projects-header">
        <h2>我的项目</h2>
        <p class="projects-subtitle">选择一个项目查看代码审查数据</p>
      </div>
      <div v-if="projects.length === 0" class="empty-state">
        <p>暂无可用项目，请检查 GitLab 令牌权限</p>
      </div>
      <div class="project-grid">
        <div v-for="p in projects" :key="p.id" class="project-card">
          <div class="project-card-top">
            <div class="project-avatar">{{ (p.name || '?')[0].toUpperCase() }}</div>
            <div class="project-info">
              <div class="project-name">{{ p.name }}</div>
              <div class="project-path">{{ p.pathWithNamespace }}</div>
            </div>
          </div>
          <div class="project-desc" v-if="p.description">{{ p.description }}</div>
          <div class="project-meta">
            <span :class="['meta-visibility', p.visibility]">{{ p.visibility }}</span>
            <span class="meta-branch" v-if="p.defaultBranch">{{ p.defaultBranch }}</span>
          </div>
          <div class="project-actions">
            <button class="btn-select" @click="selectProject(p)">查看仪表盘</button>
            <button class="btn-reviews" @click.stop="viewReviews(p.id)">审查记录</button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.projects-page { padding: 8px 0; }
.projects-header { margin-bottom: 24px; }
.projects-header h2 { font-size: 22px; margin: 0 0 4px; }
.projects-subtitle { color: #6b7280; margin: 0; font-size: 14px; }

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}
.project-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.project-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); border-color: #6366f1; }

.project-card-top { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
.project-avatar {
  width: 44px; height: 44px; border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 700; flex-shrink: 0;
}
.project-info { min-width: 0; }
.project-name { font-weight: 600; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.project-path { font-size: 13px; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.project-desc {
  font-size: 13px; color: #4b5563; margin-bottom: 12px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.project-meta { display: flex; gap: 8px; margin-bottom: 14px; }
.meta-visibility {
  font-size: 11px; padding: 2px 8px; border-radius: 4px;
  text-transform: uppercase; font-weight: 600;
}
.meta-visibility.public { background: #d1fae5; color: #065f46; }
.meta-visibility.private { background: #fef3c7; color: #92400e; }
.meta-visibility.internal { background: #dbeafe; color: #1e40af; }
.meta-branch { font-size: 12px; color: #6b7280; background: #f3f4f6; padding: 2px 8px; border-radius: 4px; }

.project-actions { display: flex; gap: 8px; }
.btn-select, .btn-reviews {
  flex: 1; padding: 8px 0; border-radius: 8px; font-size: 13px; font-weight: 500;
  cursor: pointer; border: none; transition: opacity 0.15s;
}
.btn-select { background: #6366f1; color: #fff; }
.btn-reviews { background: #f3f4f6; color: #374151; }
.btn-select:hover { opacity: 0.9; }
.btn-reviews:hover { background: #e5e7eb; }
</style>

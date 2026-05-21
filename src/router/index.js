import { createRouter, createWebHistory } from 'vue-router'
import Projects from '../views/Projects.vue'
import Dashboard from '../views/Dashboard.vue'
import ReviewList from '../views/ReviewList.vue'
import ReviewDetail from '../views/ReviewDetail.vue'

const routes = [
  { path: '/', redirect: '/projects' },
  { path: '/projects', name: 'Projects', component: Projects, meta: { title: '我的项目' } },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard, meta: { title: '仪表盘' } },
  { path: '/reviews', name: 'ReviewList', component: ReviewList, meta: { title: '审查记录' } },
  { path: '/reviews/:id', name: 'ReviewDetail', component: ReviewDetail, meta: { title: '审查详情' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

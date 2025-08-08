import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import SttRoutes from '@/stt_test/router/sttRoutes'

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/audio'},
  ...SttRoutes
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router

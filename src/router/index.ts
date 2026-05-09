import { createRouter, createWebHistory } from 'vue-router'
import FireCalculator from '@/view/FireCalculator.vue'
import CapitalFlow from '@/view/CapitalFlow.vue'

const routes = [
  {
    path: '/',
    name: 'FireCalculator',
    component: FireCalculator
  },
  {
    path: '/capital-flow',
    name: 'CapitalFlow',
    component: CapitalFlow
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
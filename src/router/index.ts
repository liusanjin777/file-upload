/**
 * @description: 路由
 * @return {*}
 */
import { RouteRecordRaw } from "vue-router";
import { createRouter, createWebHashHistory } from "vue-router";
export const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'layout',
    component: () => import('@/layout/index.vue'),
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;

import { createRouter, createWebHashHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import Estoque from '../views/Estoque.vue';
import Vendas from '../views/Vendas.vue';
import Relatorios from '../views/Relatorios.vue';
import Cupom from '../views/Cupom.vue';

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/estoque',
    name: 'Estoque',
    component: Estoque
  },
  {
    path: '/vendas',
    name: 'Vendas',
    component: Vendas
  },
  {
    path: '/relatorios',
    name: 'Relatorios',
    component: Relatorios
  },
  {
    path: '/cupom/:id',
    name: 'Cupom',
    component: Cupom,
    props: true
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;
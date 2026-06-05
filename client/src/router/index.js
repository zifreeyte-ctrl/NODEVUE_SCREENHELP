import { createRouter, createWebHistory } from 'vue-router';
import { authStore } from '../stores/auth';

const routes = [
    {
        path: '/',
        name: 'home',
        component: () => import('../pages/Home.vue')
    },
    {
        path: '/about',
        name: 'about',
        component: () => import('../pages/About.vue')
    },
    {
        path: '/contact',
        name: 'contact',
        component: () => import('../pages/Contact.vue')
    },

    {
        path: '/login',
        name: 'login',
        meta: { guestOnly: true },
        component: () => import('../pages/Login.vue')
    },
    {
        path: '/register',
        name: 'register',
        meta: { guestOnly: true },
        component: () => import('../pages/Register.vue')
    },

    {
        path: '/dashboard',
        name: 'dashboard',
        meta: { auth: true },
        component: () => import('../pages/Dashboard.vue')
    },

    {
        path: '/monitors',
        name: 'monitors',
        meta: { auth: true },
        component: () => import('../pages/monitors/MonitorIndex.vue')
    },
    {
        path: '/monitors/create',
        name: 'monitors.create',
        meta: { auth: true, admin: true },
        component: () => import('../pages/monitors/MonitorForm.vue')
    },
    {
        path: '/monitors/:id',
        name: 'monitors.show',
        meta: { auth: true },
        component: () => import('../pages/monitors/MonitorShow.vue')
    },
    {
        path: '/monitors/:id/edit',
        name: 'monitors.edit',
        meta: { auth: true, admin: true },
        component: () => import('../pages/monitors/MonitorForm.vue')
    },

    {
        path: '/repairs',
        name: 'repairs',
        meta: { auth: true },
        component: () => import('../pages/repairs/RepairIndex.vue')
    },
    {
        path: '/repairs/create',
        name: 'repairs.create',
        meta: { auth: true, admin: true },
        component: () => import('../pages/repairs/RepairForm.vue')
    },
    {
        path: '/repairs/:id',
        name: 'repairs.show',
        meta: { auth: true },
        component: () => import('../pages/repairs/RepairShow.vue')
    },
    {
        path: '/repairs/:id/edit',
        name: 'repairs.edit',
        meta: { auth: true, admin: true },
        component: () => import('../pages/repairs/RepairForm.vue')
    },

    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach((to) => {
    if (to.meta.auth && !authStore.isAuth) {
        return { name: 'login' };
    }

    if (to.meta.guestOnly && authStore.isAuth) {
        return { name: 'dashboard' };
    }

    if (to.meta.admin && !authStore.isAdmin) {
        return { name: 'dashboard' };
    }

    return true;
});

export default router;
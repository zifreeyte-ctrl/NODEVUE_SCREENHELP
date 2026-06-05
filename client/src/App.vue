<template>
    <div class="app">
        <header class="site-header">
            <div class="header-inner">
                <RouterLink to="/" class="brand-title">
                    ScreenHelp
                </RouterLink>

                <nav class="main-menu">
                    <RouterLink to="/">🏠 Главная</RouterLink>
                    <RouterLink to="/about">ℹ️ О нас</RouterLink>
                    <RouterLink to="/contact">📞 Контакты</RouterLink>

                    <template v-if="auth.isAuth">
                        <RouterLink to="/monitors">🖥️ Мониторы</RouterLink>
                        <RouterLink to="/repairs">🔧 Ремонт</RouterLink>

                        <button type="button" class="menu-button" @click="logout">
                            🚪 Выход
                        </button>
                    </template>

                    <template v-else>
                        <RouterLink to="/login">🔐 Вход</RouterLink>
                        <RouterLink to="/register">📝 Регистрация</RouterLink>
                    </template>
                </nav>
            </div>
        </header>

        <main class="page-main">
            <RouterView />
        </main>

        <footer class="site-footer">
            <p>ScreenHelp — ремонт и продажа мониторов</p>
        </footer>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { authStore as auth } from './stores/auth';

const router = useRouter();

function logout() {
    auth.clear();
    router.push('/');
}
</script>
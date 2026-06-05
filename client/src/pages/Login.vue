<template>
    <div class="auth-page">
        <RouterLink to="/" class="brand auth-brand">
            <span class="brand-mark">SH</span>
            <span><strong>ScreenHelp</strong><small>сервис мониторов</small></span>
        </RouterLink>

        <section class="auth-card">
            <h1 class="auth-title">Вход в систему</h1>
            <p class="auth-subtitle">Используйте данные администратора или пользователя из сидера.</p>
            <p v-if="error" class="form-error">{{ error }}</p>

            <form class="auth-form" @submit.prevent="submit">
                <label>
                    <span>Email</span>
                    <input v-model.trim="form.email" type="email" required autofocus autocomplete="username">
                </label>
                <label>
                    <span>Пароль</span>
                    <input v-model="form.password" type="password" required autocomplete="current-password">
                </label>
                <label class="checkbox-line">
                    <input v-model="remember" type="checkbox">
                    <span>Запомнить меня</span>
                </label>
                <div class="form-actions">
                    <RouterLink to="/register" class="btn btn-light">Регистрация</RouterLink>
                    <button class="btn btn-primary" type="submit" :disabled="loading">{{ loading ? 'Вход...' : 'Войти' }}</button>
                </div>
            </form>
        </section>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, apiMessage } from '../services/api';
import { authStore } from '../stores/auth';

const router = useRouter();
const loading = ref(false);
const error = ref('');
const remember = ref(true);
const form = reactive({ email: '', password: '' });

async function submit() {
    loading.value = true;
    error.value = '';
    try {
        const { data } = await api.post('/auth/login', form);
        authStore.setAuth(data.token, data.user);
        router.push('/dashboard');
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось войти.');
    } finally {
        loading.value = false;
    }
}
</script>

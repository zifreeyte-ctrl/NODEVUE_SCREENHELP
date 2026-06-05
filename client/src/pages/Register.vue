<template>
    <div class="auth-page">
        <RouterLink to="/" class="brand auth-brand">
            <span class="brand-mark">SH</span>
            <span><strong>ScreenHelp</strong><small>сервис мониторов</small></span>
        </RouterLink>

        <section class="auth-card">
            <h1 class="auth-title">Регистрация</h1>
            <p class="auth-subtitle">Новый пользователь получает роль user и может просматривать записи.</p>
            <p v-if="error" class="form-error">{{ error }}</p>

            <form class="auth-form" @submit.prevent="submit">
                <label><span>Имя</span><input v-model.trim="form.name" type="text" required autofocus autocomplete="name"></label>
                <label><span>Email</span><input v-model.trim="form.email" type="email" required autocomplete="username"></label>
                <label><span>Пароль</span><input v-model="form.password" type="password" required autocomplete="new-password"></label>
                <label><span>Повтор пароля</span><input v-model="form.password_confirmation" type="password" required autocomplete="new-password"></label>
                <div class="form-actions">
                    <RouterLink to="/login" class="btn btn-light">Уже есть аккаунт</RouterLink>
                    <button class="btn btn-primary" type="submit" :disabled="loading">{{ loading ? 'Создание...' : 'Зарегистрироваться' }}</button>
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
const form = reactive({ name: '', email: '', password: '', password_confirmation: '' });

async function submit() {
    loading.value = true;
    error.value = '';
    try {
        const { data } = await api.post('/auth/register', form);
        authStore.setAuth(data.token, data.user);
        router.push('/dashboard');
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось зарегистрироваться.');
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">Профиль</span>
                <h1>Настройки пользователя</h1>
                <p>Можно изменить имя, email и при необходимости пароль.</p>
            </div>
        </div>

        <p v-if="message" class="alert alert-success">{{ message }}</p>
        <p v-if="error" class="alert alert-error">{{ error }}</p>

        <form class="crud-form" @submit.prevent="submit">
            <div class="form-grid">
                <label><span>Имя</span><input v-model.trim="form.name" type="text" required></label>
                <label><span>Email</span><input v-model.trim="form.email" type="email" required></label>
                <label><span>Новый пароль</span><input v-model="form.password" type="password" placeholder="Оставьте пустым, если менять не нужно"></label>
                <label><span>Роль</span><input :value="auth.user.role" disabled></label>
            </div>
            <div class="form-actions">
                <button class="btn btn-primary" type="submit" :disabled="loading">Сохранить</button>
                <RouterLink to="/dashboard" class="btn btn-secondary">Назад</RouterLink>
            </div>
        </form>
    </section>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { api, apiMessage } from '../services/api';
import { authStore as auth } from '../stores/auth';

const form = reactive({ name: auth.user?.name || '', email: auth.user?.email || '', password: '' });
const loading = ref(false);
const error = ref('');
const message = ref('');

async function submit() {
    loading.value = true;
    error.value = '';
    message.value = '';
    try {
        const payload = { name: form.name, email: form.email };
        if (form.password) payload.password = form.password;
        const { data } = await api.put('/auth/profile', payload);
        auth.setUser(data.user);
        form.password = '';
        message.value = 'Профиль сохранён.';
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось сохранить профиль.');
    } finally {
        loading.value = false;
    }
}
</script>

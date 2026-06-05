<template>
    <div v-if="loading" class="section-card loader-card">Загрузка записи...</div>
    <template v-else-if="monitor">
        <section class="section-card">
            <div class="page-top">
                <div>
                    <span class="eyebrow">Подробный просмотр</span>
                    <h1>{{ monitor.Бренд }} {{ monitor.Модель }}</h1>
                </div>
                <div class="hero-actions">
                    <RouterLink v-if="auth.isAdmin" :to="`/monitors/${monitor.id}/edit`" class="btn btn-primary">Редактировать</RouterLink>
                    <RouterLink to="/monitors" class="btn btn-secondary">Назад</RouterLink>
                </div>
            </div>
        </section>

        <section class="detail-grid">
            <div class="detail-photo-card"><img :src="imageUrl(monitor.image_url)" :alt="`${monitor.Бренд} ${monitor.Модель}`"></div>
            <div class="section-card detail-info-card">
                <h2>Характеристики</h2>
                <table class="details-table">
                    <tr><th>ID</th><td>{{ monitor.id }}</td></tr>
                    <tr><th>Фото</th><td>{{ monitor.image_url || 'Не указано' }}</td></tr>
                    <tr><th>Бренд</th><td>{{ monitor.Бренд }}</td></tr>
                    <tr><th>Модель</th><td>{{ monitor.Модель }}</td></tr>
                    <tr><th>Диагональ</th><td>{{ monitor.Диагональ }}″</td></tr>
                    <tr><th>Разрешение</th><td>{{ monitor.Резолюция }}</td></tr>
                    <tr><th>Тип матрицы</th><td>{{ monitor.Тип_Матрицы }}</td></tr>
                    <tr><th>Частота обновления</th><td>{{ monitor.Частота_Обновления }} Гц</td></tr>
                    <tr><th>Цена</th><td><span class="price">{{ money(monitor.Цена) }}</span></td></tr>
                    <tr><th>Количество</th><td>{{ monitor.Количество }}</td></tr>
                </table>
            </div>
        </section>
    </template>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api, apiMessage } from '../../services/api';
import { authStore as auth } from '../../stores/auth';
import { imageUrl, money } from '../../utils/image';

const route = useRoute();
const monitor = ref(null);
const loading = ref(true);

onMounted(async () => {
    try {
        const { data } = await api.get(`/monitors/${route.params.id}`);
        monitor.value = data;
    } catch (e) {
        alert(apiMessage(e, 'Не удалось загрузить запись.'));
    } finally {
        loading.value = false;
    }
});
</script>

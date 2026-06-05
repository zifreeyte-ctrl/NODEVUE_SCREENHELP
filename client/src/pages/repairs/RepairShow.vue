<template>
    <div v-if="loading" class="section-card loader-card">Загрузка записи...</div>
    <template v-else-if="repair">
        <section class="section-card">
            <div class="page-top">
                <div>
                    <span class="eyebrow">Подробный просмотр</span>
                    <h1>Заявка #{{ repair.id }} — {{ repair.Имя_Клиента }}</h1>
                </div>
                <div class="hero-actions">
                    <RouterLink v-if="auth.isAdmin" :to="`/repairs/${repair.id}/edit`" class="btn btn-primary">Редактировать</RouterLink>
                    <RouterLink to="/repairs" class="btn btn-secondary">Назад</RouterLink>
                </div>
            </div>
        </section>

        <section class="detail-grid">
            <div class="detail-photo-card"><img :src="imageUrl(repair.image_url)" :alt="`${repair.Бренд_Монитора} ${repair.Модель_Монитора}`"></div>
            <div class="section-card detail-info-card">
                <h2>Данные заявки</h2>
                <table class="details-table">
                    <tr><th>ID</th><td>{{ repair.id }}</td></tr>
                    <tr><th>Фото</th><td>{{ repair.image_url || 'Не указано' }}</td></tr>
                    <tr><th>Имя клиента</th><td>{{ repair.Имя_Клиента }}</td></tr>
                    <tr><th>Телефон клиента</th><td>{{ repair.Телефон_Клиента }}</td></tr>
                    <tr><th>Бренд монитора</th><td>{{ repair.Бренд_Монитора }}</td></tr>
                    <tr><th>Модель монитора</th><td>{{ repair.Модель_Монитора }}</td></tr>
                    <tr><th>Описание проблемы</th><td>{{ repair.Описание_Вопроса }}</td></tr>
                    <tr><th>Результат диагностики</th><td>{{ repair.Диагностический_Результат || 'Диагностика ещё не проведена' }}</td></tr>
                    <tr><th>Стоимость ремонта</th><td><span class="price">{{ money(repair.Стоимость_Ремонта) }}</span></td></tr>
                    <tr><th>Статус</th><td><span class="status" :class="`status-${repair.Статус}`">{{ repair.Статус }}</span></td></tr>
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
const repair = ref(null);
const loading = ref(true);

onMounted(async () => {
    try {
        const { data } = await api.get(`/repairs/${route.params.id}`);
        repair.value = data;
    } catch (e) {
        alert(apiMessage(e, 'Не удалось загрузить запись.'));
    } finally {
        loading.value = false;
    }
});
</script>

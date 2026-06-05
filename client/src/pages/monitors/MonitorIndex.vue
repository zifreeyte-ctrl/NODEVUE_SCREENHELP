<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">Каталог</span>
                <h1>Мониторы</h1>
                <p>Список мониторов, которые доступны для продажи и проверки в сервисном центре.</p>
            </div>
            <RouterLink v-if="auth.isAdmin" to="/monitors/create" class="btn btn-primary">+ Добавить монитор</RouterLink>
        </div>

        <form class="filter-card" @submit.prevent="load(1)">
            <label><span>Бренд</span><input v-model.trim="filters.brand" type="text" placeholder="Samsung, LG, Dell"></label>
            <label><span>Модель</span><input v-model.trim="filters.model" type="text" placeholder="Odyssey, UltraGear"></label>
            <div class="filter-actions">
                <button type="submit" class="btn btn-secondary">Найти</button>
                <button type="button" class="btn btn-light" @click="reset">Сброс</button>
            </div>
        </form>
    </section>

    <section class="section-card table-card">
        <div v-if="loading" class="loader-card">Загрузка таблицы...</div>
        <div v-else class="table-responsive">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Фото</th>
                        <th>Бренд</th>
                        <th>Модель</th>
                        <th>Диагональ</th>
                        <th>Цена</th>
                        <th>Количество</th>
                        <th class="actions-col">Действия</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="monitor in rows" :key="monitor.id">
                        <td><img :src="imageUrl(monitor.image_url)" :alt="`${monitor.Бренд} ${monitor.Модель}`" class="table-photo"></td>
                        <td>{{ monitor.Бренд }}</td>
                        <td>{{ monitor.Модель }}</td>
                        <td>{{ monitor.Диагональ }}″</td>
                        <td>{{ money(monitor.Цена) }}</td>
                        <td>{{ monitor.Количество }}</td>
                        <td>
                            <div class="action-buttons">
                                <RouterLink :to="`/monitors/${monitor.id}`" class="icon-btn" title="Просмотр">👁️</RouterLink>
                                <RouterLink v-if="auth.isAdmin" :to="`/monitors/${monitor.id}/edit`" class="icon-btn" title="Редактировать">✏️</RouterLink>
                                <button v-if="auth.isAdmin" type="button" class="icon-btn danger" title="Удалить" @click="remove(monitor)">🗑️</button>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="!rows.length"><td colspan="7" class="empty-cell">Записи не найдены</td></tr>
                </tbody>
            </table>
        </div>

        <div class="pagination-wrap">
            <div class="pagination-buttons">
                <button class="btn btn-light" :disabled="page <= 1" @click="load(page - 1)">Назад</button>
                <span>Страница {{ page }} из {{ lastPage }}</span>
                <button class="btn btn-light" :disabled="page >= lastPage" @click="load(page + 1)">Вперёд</button>
            </div>
        </div>
    </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { api, apiMessage } from '../../services/api';
import { authStore as auth } from '../../stores/auth';
import { imageUrl, money } from '../../utils/image';

const rows = ref([]);
const loading = ref(false);
const page = ref(1);
const lastPage = ref(1);
const filters = reactive({ brand: '', model: '' });

async function load(nextPage = 1) {
    loading.value = true;
    try {
        const { data } = await api.get('/monitors', { params: { ...filters, page: nextPage } });
        rows.value = data.data;
        page.value = data.page;
        lastPage.value = data.lastPage;
    } catch (e) {
        alert(apiMessage(e, 'Не удалось загрузить мониторы.'));
    } finally {
        loading.value = false;
    }
}

function reset() {
    filters.brand = '';
    filters.model = '';
    load(1);
}

async function remove(monitor) {
    if (!confirm('Удалить монитор?')) return;
    try {
        await api.delete(`/monitors/${monitor.id}`);
        await load(page.value);
    } catch (e) {
        alert(apiMessage(e, 'Не удалось удалить монитор.'));
    }
}

onMounted(() => load(1));
</script>

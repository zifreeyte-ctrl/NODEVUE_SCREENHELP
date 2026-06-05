<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">Учёт ремонта</span>
                <h1>Заявки на ремонт</h1>
                <p>Таблица заявок клиентов: диагностика, статус ремонта и стоимость работ.</p>
            </div>
            <RouterLink v-if="auth.isAdmin" to="/repairs/create" class="btn btn-primary">+ Создать заявку</RouterLink>
        </div>

        <form class="filter-card three-cols" @submit.prevent="load(1)">
            <label><span>Клиент</span><input v-model.trim="filters.client" type="text" placeholder="Иван Смирнов"></label>
            <label><span>Телефон</span><input v-model.trim="filters.phone" type="text" placeholder="+7"></label>
            <label>
                <span>Статус</span>
                <select v-model="filters.status">
                    <option value="">Все</option>
                    <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
                </select>
            </label>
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
                        <th>Клиент</th>
                        <th>Телефон</th>
                        <th>Монитор</th>
                        <th>Статус</th>
                        <th>Стоимость</th>
                        <th class="actions-col">Действия</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="repair in rows" :key="repair.id">
                        <td><img :src="imageUrl(repair.image_url)" :alt="`${repair.Бренд_Монитора} ${repair.Модель_Монитора}`" class="table-photo"></td>
                        <td>{{ repair.Имя_Клиента }}</td>
                        <td>{{ repair.Телефон_Клиента }}</td>
                        <td>{{ repair.Бренд_Монитора }} {{ repair.Модель_Монитора }}</td>
                        <td><span class="status" :class="`status-${repair.Статус}`">{{ repair.Статус }}</span></td>
                        <td>{{ money(repair.Стоимость_Ремонта) }}</td>
                        <td>
                            <div class="action-buttons">
                                <RouterLink :to="`/repairs/${repair.id}`" class="icon-btn" title="Просмотр">👁️</RouterLink>
                                <RouterLink v-if="auth.isAdmin" :to="`/repairs/${repair.id}/edit`" class="icon-btn" title="Редактировать">✏️</RouterLink>
                                <button v-if="auth.isAdmin" type="button" class="icon-btn danger" title="Удалить" @click="remove(repair)">🗑️</button>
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

const statuses = ['Принят', 'Диагностика', 'Ремонт', 'Готов', 'Выдан'];
const rows = ref([]);
const loading = ref(false);
const page = ref(1);
const lastPage = ref(1);
const filters = reactive({ client: '', phone: '', status: '' });

async function load(nextPage = 1) {
    loading.value = true;
    try {
        const { data } = await api.get('/repairs', { params: { ...filters, page: nextPage } });
        rows.value = data.data;
        page.value = data.page;
        lastPage.value = data.lastPage;
    } catch (e) {
        alert(apiMessage(e, 'Не удалось загрузить заявки.'));
    } finally {
        loading.value = false;
    }
}

function reset() {
    filters.client = '';
    filters.phone = '';
    filters.status = '';
    load(1);
}

async function remove(repair) {
    if (!confirm('Удалить заявку?')) return;
    try {
        await api.delete(`/repairs/${repair.id}`);
        await load(page.value);
    } catch (e) {
        alert(apiMessage(e, 'Не удалось удалить заявку.'));
    }
}

onMounted(() => load(1));
</script>

<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">{{ isEdit ? 'Редактирование' : 'Создание' }}</span>
                <h1>{{ isEdit ? 'Редактировать монитор' : 'Добавить монитор' }}</h1>
                <p>Заполните данные монитора. Фото можно загрузить с компьютера.</p>
            </div>
        </div>

        <p v-if="error" class="alert alert-error">{{ error }}</p>

        <form class="crud-form" @submit.prevent="submit">
            <div v-if="isEdit && form.image_url" class="current-photo">
                <span>Текущее фото</span>
                <img :src="imageUrl(form.image_url)" alt="Текущее фото">
            </div>

            <div class="form-grid">
                <label>
                    <span>Бренд *</span>
                    <input v-model.trim="form['Бренд']" type="text" required placeholder="Samsung">
                </label>

                <label>
                    <span>Модель *</span>
                    <input v-model.trim="form['Модель']" type="text" required placeholder="Odyssey G5">
                </label>

                <label>
                    <span>Диагональ *</span>
                    <input v-model="form['Диагональ']" type="number" step="0.1" required placeholder="27.0">
                </label>

                <label>
                    <span>Разрешение *</span>
                    <input v-model.trim="form['Резолюция']" type="text" required placeholder="2560x1440">
                </label>

                <label>
                    <span>Тип матрицы *</span>
                    <input v-model.trim="form['Тип_Матрицы']" type="text" required placeholder="IPS">
                </label>

                <label>
                    <span>Частота обновления *</span>
                    <input v-model="form['Частота_Обновления']" type="number" required placeholder="144">
                </label>

                <label>
                    <span>Цена *</span>
                    <input v-model="form['Цена']" type="number" step="0.01" required placeholder="28990">
                </label>

                <label>
                    <span>Количество *</span>
                    <input v-model="form['Количество']" type="number" required placeholder="8">
                </label>
            </div>

            <div class="form-grid one-column">
                <label>
                    <span>Фото из папки public/images или public/uploads</span>
                    <input v-model.trim="form.image_url" type="text" placeholder="samsung.jpg или uploads/photo.jpg">
                </label>

                <label>
                    <span>Загрузить фото с компьютера</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" @change="onFile">
                </label>
            </div>

            <div class="form-actions">
                <button type="submit" class="btn btn-primary" :disabled="loading">
                    {{ loading ? 'Сохранение...' : 'Сохранить' }}
                </button>

                <RouterLink to="/monitors" class="btn btn-secondary">
                    Отмена
                </RouterLink>
            </div>
        </form>
    </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, apiMessage } from '../../services/api';
import { imageUrl } from '../../utils/image';

const route = useRoute();
const router = useRouter();

const isEdit = computed(() => route.name === 'monitors.edit');

const loading = ref(false);
const error = ref('');
const file = ref(null);

const form = reactive({
    'Бренд': '',
    'Модель': '',
    'Диагональ': '',
    'Резолюция': '',
    'Тип_Матрицы': '',
    'Частота_Обновления': '',
    'Цена': '',
    'Количество': '',
    image_url: ''
});

function onFile(event) {
    file.value = event.target.files?.[0] || null;
}

function toFormData() {
    const data = new FormData();

    data.append('brand', form['Бренд'] ?? '');
    data.append('model', form['Модель'] ?? '');
    data.append('diagonal', form['Диагональ'] ?? '');
    data.append('resolution', form['Резолюция'] ?? '');
    data.append('panel_type', form['Тип_Матрицы'] ?? '');
    data.append('refresh_rate', form['Частота_Обновления'] ?? '');
    data.append('price', form['Цена'] ?? '');
    data.append('quantity', form['Количество'] ?? '');
    data.append('image_url', form.image_url ?? '');

    if (file.value) {
        data.append('photo', file.value);
    }

    return data;
}

onMounted(async () => {
    if (!isEdit.value) {
        return;
    }

    loading.value = true;
    error.value = '';

    try {
        const { data } = await api.get(`/monitors/${route.params.id}`);
        Object.assign(form, data);
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось загрузить запись.');
    } finally {
        loading.value = false;
    }
});

async function submit() {
    loading.value = true;
    error.value = '';

    try {
        if (isEdit.value) {
            await api.put(`/monitors/${route.params.id}`, toFormData());
        } else {
            await api.post('/monitors', toFormData());
        }

        router.push('/monitors');
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось сохранить запись.');
    } finally {
        loading.value = false;
    }
}
</script>
<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">{{ isEdit ? 'Редактирование' : 'Создание' }}</span>
                <h1>{{ isEdit ? 'Редактировать заявку' : 'Создать заявку' }}</h1>
                <p>Заполните данные заявки. Фото можно загрузить с компьютера.</p>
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
                    <span>Имя клиента *</span>
                    <input v-model.trim="form['Имя_Клиента']" type="text" required placeholder="Иван Смирнов">
                </label>

                <label>
                    <span>Телефон клиента *</span>
                    <input v-model.trim="form['Телефон_Клиента']" type="text" required placeholder="+7 (900) 111-22-33">
                </label>

                <label>
                    <span>Бренд монитора *</span>
                    <input v-model.trim="form['Бренд_Монитора']" type="text" required placeholder="Samsung">
                </label>

                <label>
                    <span>Модель монитора *</span>
                    <input v-model.trim="form['Модель_Монитора']" type="text" required placeholder="Odyssey G5">
                </label>

                <label>
                    <span>Стоимость ремонта</span>
                    <input v-model="form['Стоимость_Ремонта']" type="number" step="0.01" placeholder="4200">
                </label>

                <label>
                    <span>Статус *</span>
                    <select v-model="form['Статус']" required>
                        <option v-for="status in statuses" :key="status" :value="status">
                            {{ status }}
                        </option>
                    </select>
                </label>
            </div>

            <div class="form-grid one-column">
                <label>
                    <span>Описание проблемы *</span>
                    <textarea v-model.trim="form['Описание_Вопроса']" rows="4" required placeholder="Опишите неисправность"></textarea>
                </label>

                <label>
                    <span>Результат диагностики</span>
                    <textarea v-model.trim="form['Диагностический_Результат']" rows="3" placeholder="Что обнаружил мастер"></textarea>
                </label>

                <label>
                    <span>Фото из папки public/images или public/uploads</span>
                    <input v-model.trim="form.image_url" type="text" placeholder="repair1.jpg или uploads/photo.jpg">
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

                <RouterLink to="/repairs" class="btn btn-secondary">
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

const statuses = ['Принят', 'Диагностика', 'Ремонт', 'Готов', 'Выдан'];
const isEdit = computed(() => route.name === 'repairs.edit');

const loading = ref(false);
const error = ref('');
const file = ref(null);

const form = reactive({
    'Имя_Клиента': '',
    'Телефон_Клиента': '',
    'Бренд_Монитора': '',
    'Модель_Монитора': '',
    'Описание_Вопроса': '',
    'Диагностический_Результат': '',
    'Стоимость_Ремонта': '',
    'Статус': 'Принят',
    image_url: ''
});

function onFile(event) {
    file.value = event.target.files?.[0] || null;
}

function toFormData() {
    const data = new FormData();

    data.append('client_name', form['Имя_Клиента'] ?? '');
    data.append('client_phone', form['Телефон_Клиента'] ?? '');
    data.append('monitor_brand', form['Бренд_Монитора'] ?? '');
    data.append('monitor_model', form['Модель_Монитора'] ?? '');
    data.append('problem_description', form['Описание_Вопроса'] ?? '');
    data.append('diagnostic_result', form['Диагностический_Результат'] ?? '');
    data.append('repair_cost', form['Стоимость_Ремонта'] ?? '');
    data.append('status', form['Статус'] ?? 'Принят');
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
        const { data } = await api.get(`/repairs/${route.params.id}`);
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
            await api.put(`/repairs/${route.params.id}`, toFormData());
        } else {
            await api.post('/repairs', toFormData());
        }

        router.push('/repairs');
    } catch (e) {
        error.value = apiMessage(e, 'Не удалось сохранить запись.');
    } finally {
        loading.value = false;
    }
}
</script>
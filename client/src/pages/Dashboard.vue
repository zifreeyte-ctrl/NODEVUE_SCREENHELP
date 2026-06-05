<template>
    <section class="section-card">
        <div class="page-top">
            <div>
                <span class="eyebrow">Панель</span>
                <h1>Главная панель ScreenHelp</h1>
                <p>Вы вошли как {{ auth.user.name }}. Роль: {{ auth.user.role }}.</p>
            </div>
            <div class="hero-actions">
                <RouterLink to="/monitors" class="btn btn-primary">Мониторы</RouterLink>
                <RouterLink to="/repairs" class="btn btn-secondary">Ремонт</RouterLink>
            </div>
        </div>
    </section>

    <section class="feature-grid">
        <article class="feature-card">
            <div class="feature-icon">👁️</div>
            <h3>Просмотр записей</h3>
            <p>Обычный пользователь может открывать таблицы и подробный просмотр записей.</p>
        </article>
        <article class="feature-card">
            <div class="feature-icon">✏️</div>
            <h3>CRUD администратора</h3>
            <p>Администратор может добавлять, редактировать и удалять мониторы и заявки.</p>
        </article>
        <article class="feature-card">
            <div class="feature-icon">🖼️</div>
            <h3>Фото с компьютера</h3>
            <p>В формах можно загрузить новое изображение или указать файл из папки images/uploads.</p>
        </article>
    </section>
</template>

<script setup>
import { authStore as auth } from '../stores/auth';
</script>

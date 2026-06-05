<template>
    <section class="home-page">
        <h1>Профессиональный ремонт и продажа мониторов</h1>

        <p>
            Наш сервисный центр работает с 2012 года. За это время мы помогли тысячам
            клиентов вернуть к жизни их мониторы, а также подобрать новые устройства
            под любые задачи. Мы специализируемся на всех известных брендах:
            <strong>LG, Samsung, Dell, Acer, ASUS, BenQ, HP, Philips</strong> и многих других.
        </p>

        <p>
            В нашем магазине вы найдёте как бюджетные модели для офиса, так и
            профессиональные мониторы для дизайнеров и геймеров с частотой обновления
            до 240 Гц и матрицами IPS, VA, TN. Все продаваемые мониторы проходят
            предпродажную подготовку и имеют гарантию до 36 месяцев.
        </p>

        <div class="home-photo-row">
            <img :src="imageUrl('1.jpg')" alt="Монитор для продажи">
            <img :src="imageUrl('2.jpg')" alt="Игровой монитор">
            <img :src="imageUrl('3.jpg')" alt="Широкоформатный монитор">
        </div>

        <h2>Что мы предлагаем</h2>

        <div class="home-service-grid">
            <article class="home-service-card">
                <h3>🛠️ Ремонт любой сложности</h3>
                <p>
                    Замена матрицы, шлейфа, блока питания, подсветки, перепайка BGA,
                    восстановление после залития.
                </p>
            </article>

            <article class="home-service-card">
                <h3>🖥️ Продажа новых мониторов</h3>
                <p>
                    Официальная гарантия, доставка по городу, помощь в выборе под ваш
                    бюджет и задачи.
                </p>
            </article>

            <article class="home-service-card">
                <h3>🔄 Trade-in</h3>
                <p>
                    Обменяйте свой старый монитор на новый с доплатой. Оценим ваше
                    устройство честно.
                </p>
            </article>

            <article class="home-service-card">
                <h3>🚀 Выезд мастера</h3>
                <p>
                    Если не можете привезти монитор — приедем сами. Диагностика на дому
                    бесплатно при ремонте.
                </p>
            </article>
        </div>

        <h2>Почему нам доверяют</h2>

        <div class="home-trust-grid">
            <div class="home-trust-card">
                <strong>12+</strong>
                <span>лет успешной работы</span>
            </div>

            <div class="home-trust-card">
                <strong>12 000+</strong>
                <span>отремонтированных мониторов</span>
            </div>

            <div class="home-trust-card">
                <strong>98%</strong>
                <span>положительных отзывов</span>
            </div>

            <div class="home-trust-card">
                <strong>5 000+</strong>
                <span>проданных мониторов</span>
            </div>

            <div class="home-trust-card">
                <strong>7</strong>
                <span>инженеров в штате</span>
            </div>
        </div>
    </section>
</template>

<script setup>
import { imageUrl } from '../utils/image';
</script>
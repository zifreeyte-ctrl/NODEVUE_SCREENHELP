const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_DATABASE || 'screenhelp_node_vue';

const monitors = [
    ['Samsung', 'Odyssey G5', 27.0, '2560x1440', 'VA', 144, 28990, 8, 'samsung.jpg'],
    ['LG', 'UltraGear 27GN800', 27.0, '2560x1440', 'IPS', 144, 31990, 6, 'lg.jpg'],
    ['Dell', 'P2422H', 23.8, '1920x1080', 'IPS', 75, 18990, 12, 'dell.jpg'],
    ['HP', 'M27fw', 27.0, '1920x1080', 'IPS', 75, 16990, 10, 'hp.jpg'],
    ['Acer', 'Nitro VG240Y', 23.8, '1920x1080', 'IPS', 165, 20990, 7, 'acer.jpg'],
    ['Samsung', 'ViewFinity S5', 34.0, '3440x1440', 'VA', 100, 42990, 3, 'samsung.jpg'],
    ['LG', '27UP850', 27.0, '3840x2160', 'IPS', 60, 45990, 4, 'lg.jpg'],
    ['Dell', 'S2722QC', 27.0, '3840x2160', 'IPS', 60, 39990, 5, 'dell.jpg'],
    ['HP', 'X27q', 27.0, '2560x1440', 'IPS', 165, 34990, 6, 'hp.jpg'],
    ['Acer', 'CB272', 27.0, '1920x1080', 'IPS', 75, 17990, 9, 'acer.jpg']
];

const repairs = [
    ['Иван Смирнов', '+7 (900) 111-22-33', 'Samsung', 'Odyssey G5', 'Не включается после скачка напряжения.', 'Неисправен блок питания, требуется замена конденсаторов.', 4200, 'Ремонт', 'repair1.jpg'],
    ['Мария Иванова', '+7 (900) 222-33-44', 'LG', 'UltraGear', 'Появились вертикальные полосы на экране.', 'Проблема со шлейфом матрицы.', 3500, 'Диагностика', 'repair2.jpg'],
    ['Павел Орлов', '+7 (900) 333-44-55', 'Dell', 'P2422H', 'Мерцает подсветка при работе.', 'Требуется замена LED-подсветки.', 5100, 'Принят', 'repair3.jpg'],
    ['Анна Петрова', '+7 (900) 444-55-66', 'HP', 'M27fw', 'Разбит экран после падения.', 'Нужна замена матрицы.', 9600, 'Готов', 'repair4.jpg'],
    ['Дмитрий Волков', '+7 (900) 555-66-77', 'Acer', 'Nitro VG240Y', 'Не работает HDMI-вход.', 'Повреждён разъём HDMI, выполнена перепайка.', 2800, 'Выдан', 'repair5.jpg'],
    ['Олег Кузнецов', '+7 (900) 666-77-88', 'Samsung', 'ViewFinity S5', 'Периодически пропадает изображение.', 'Проверяется плата управления.', null, 'Диагностика', 'repair1.jpg'],
    ['Екатерина Морозова', '+7 (900) 777-88-99', 'LG', '27UP850', 'Монитор не определяется компьютером.', 'Обнаружен сбой прошивки.', 2500, 'Ремонт', 'repair2.jpg'],
    ['Сергей Соколов', '+7 (900) 888-99-00', 'Dell', 'S2722QC', 'Не работают кнопки управления.', 'Заменена кнопочная панель.', 1800, 'Готов', 'repair3.jpg'],
    ['Никита Егоров', '+7 (900) 999-00-11', 'HP', 'X27q', 'Сильный нагрев корпуса.', 'Очистка, проверка питания, замена термопрокладок.', 3200, 'Ремонт', 'repair4.jpg'],
    ['Ольга Павлова', '+7 (900) 123-45-67', 'Acer', 'CB272', 'После включения серый экран.', 'Проверяется матрица и main-board.', null, 'Принят', 'repair5.jpg']
];

async function main() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true,
        charset: 'utf8mb4'
    });

    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8').replaceAll('screenhelp_node_vue', DB_NAME);
    await connection.query(schema);
    await connection.changeUser({ database: DB_NAME });

    const adminHash = await bcrypt.hash('admin12345', 10);
    const userHash = await bcrypt.hash('user12345', 10);

    await connection.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
        ['Администратор', 'admin@example.com', adminHash, 'admin', 'Пользователь', 'user@example.com', userHash, 'user']
    );

    for (const row of monitors) {
        await connection.query(
            'INSERT INTO monitors (`Бренд`, `Модель`, `Диагональ`, `Резолюция`, `Тип_Матрицы`, `Частота_Обновления`, `Цена`, `Количество`, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            row
        );
    }

    for (const row of repairs) {
        await connection.query(
            'INSERT INTO repairs (`Имя_Клиента`, `Телефон_Клиента`, `Бренд_Монитора`, `Модель_Монитора`, `Описание_Вопроса`, `Диагностический_Результат`, `Стоимость_Ремонта`, `Статус`, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            row
        );
    }

    await connection.end();
    console.log(`База ${DB_NAME} создана и заполнена.`);
    console.log('admin@example.com / admin12345');
    console.log('user@example.com / user12345');
}

main().catch((error) => {
    console.error('Ошибка создания БД:', error.message);
    process.exit(1);
});

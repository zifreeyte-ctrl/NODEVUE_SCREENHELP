import { API_URL } from '../services/api';

export function fileOrigin() {
    return API_URL.replace(/\/api\/?$/, '');
}

export function imageUrl(value) {
    const origin = fileOrigin();
    if (!value) return `${origin}/images/placeholder.svg`;
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith('/')) return `${origin}${value}`;
    if (value.startsWith('uploads/')) return `${origin}/${value}`;
    if (value.startsWith('images/')) return `${origin}/${value}`;
    return `${origin}/images/${value}`;
}

export function money(value) {
    if (value === null || value === undefined || value === '') return '—';
    return `${Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 0 })} ₽`;
}

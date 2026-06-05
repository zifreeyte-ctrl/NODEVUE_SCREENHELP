import { reactive } from 'vue';

function readUser() {
    try {
        return JSON.parse(localStorage.getItem('screenhelp_user') || 'null');
    } catch {
        return null;
    }
}

export const authStore = reactive({
    token: localStorage.getItem('screenhelp_token') || '',
    user: readUser(),

    get isAuth() {
        return Boolean(this.token && this.user);
    },

    get isAdmin() {
        return this.user?.role === 'admin';
    },

    setAuth(token, user) {
        this.token = token;
        this.user = user;

        localStorage.setItem('screenhelp_token', token);
        localStorage.setItem('screenhelp_user', JSON.stringify(user));
    },

    setUser(user) {
        this.user = user;
        localStorage.setItem('screenhelp_user', JSON.stringify(user));
    },

    clear() {
        this.token = '';
        this.user = null;

        localStorage.removeItem('screenhelp_token');
        localStorage.removeItem('screenhelp_user');
    }
});
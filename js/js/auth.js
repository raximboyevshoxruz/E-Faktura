const USERS_KEY = 'ef_users';
const SESSION_KEY = 'ef_current_user';

function openAuth(mode = 'login') {
    document.getElementById('auth-modal')?.classList.remove('hidden');
    switchAuthTab(mode);
}

function closeAuth() {
    document.getElementById('auth-modal')?.classList.add('hidden');
}

function switchAuthTab(mode) {
    document.getElementById('login-form').classList.toggle('hidden', mode !== 'login');
    document.getElementById('register-form').classList.toggle('hidden', mode !== 'register');
}

function registerUser(e) {
    e.preventDefault();
    const firstName = document.getElementById('reg-first-name').value.trim();
    const lastName = document.getElementById('reg-last-name').value.trim();
    const company = document.getElementById('reg-company').value.trim();
    const inn = document.getElementById('reg-inn').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-pass').value;

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.find(u => String(u.email).toLowerCase() === email.toLowerCase())) {
        alert("Bu email allaqachon ro'yxatdan o'tgan!");
        return;
    }
    const user = { firstName, lastName, company, inn, email, password };
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    window.location.href = 'dashboard.html';
}

function loginUser(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-pass').value;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const found = users.find(u => String(u.email).toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) {
        alert("Email yoki parol noto'g'ri!");
        return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(found));
    window.location.href = 'dashboard.html';
}

function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

function openProfile() {
    const user = getCurrentUser();
    if (!user) return;
    document.getElementById('profile-first-name').value = user.firstName || '';
    document.getElementById('profile-last-name').value = user.lastName || '';
    document.getElementById('profile-email').value = user.email || '';
    document.getElementById('profile-current-password').value = '';
    document.getElementById('profile-new-password').value = '';
    document.getElementById('profile-confirm-password').value = '';
    document.getElementById('profile-message').textContent = '';
    document.getElementById('profile-modal').classList.remove('hidden');
}

function closeProfile() {
    document.getElementById('profile-modal').classList.add('hidden');
}

function saveProfile(e) {
    e.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const firstName = document.getElementById('profile-first-name').value.trim();
    const lastName = document.getElementById('profile-last-name').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const currentPassword = document.getElementById('profile-current-password').value;
    const newPassword = document.getElementById('profile-new-password').value;
    const confirmPassword = document.getElementById('profile-confirm-password').value;
    const message = document.getElementById('profile-message');
    const text = translations[getLang()] || translations.uz;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userIndex = users.findIndex(user => user.email === currentUser.email);

    if (userIndex === -1) {
        message.textContent = text.profile_save_error;
        message.classList.add('error');
        return;
    }

    if (users.some((user, index) => index !== userIndex && String(user.email).toLowerCase() === email.toLowerCase())) {
        message.textContent = text.email_exists;
        message.classList.add('error');
        return;
    }

    if (newPassword && users[userIndex].password !== currentPassword) {
        message.textContent = text.current_password_error;
        message.classList.add('error');
        return;
    }

    if (newPassword && newPassword !== confirmPassword) {
        message.textContent = text.password_mismatch;
        message.classList.add('error');
        return;
    }

    const updatedUser = {
        ...users[userIndex],
        firstName,
        lastName,
        email
    };
    if (newPassword) updatedUser.password = newPassword;

    users[userIndex] = updatedUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));

    const displayName = [firstName, lastName].filter(Boolean).join(' ') || updatedUser.company || email;
    document.getElementById('user-name').textContent = displayName;
    message.textContent = text.profile_saved;
    message.classList.remove('error');
    document.getElementById('profile-current-password').value = '';
    document.getElementById('profile-new-password').value = '';
    document.getElementById('profile-confirm-password').value = '';
}
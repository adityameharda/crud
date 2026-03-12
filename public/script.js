const API_URL = '/api/users';
let allUsers = [];

// DOM Elements
const userTableBody = document.getElementById('userTableBody');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const modalOverlay = document.getElementById('userModal');
const userForm = document.getElementById('userForm');
const modalTitle = document.getElementById('modalTitle');
const userIdInput = document.getElementById('userId');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const roleInput = document.getElementById('role');
const statusInput = document.getElementById('status');
const searchInput = document.getElementById('searchInput');
const toastEl = document.getElementById('toast');
const formError = document.getElementById('formError');

// Initialize
document.addEventListener('DOMContentLoaded', fetchUsers);

// Fetch all users
async function fetchUsers() {
    setLoading(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        allUsers = data;
        renderUsers(allUsers);
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        setLoading(false);
    }
}

// Render users to table
function renderUsers(users) {
    userTableBody.innerHTML = '';

    if (users.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    users.forEach(user => {
        const tr = document.createElement('tr');

        // Initial letter for avatar
        const initial = user.name.charAt(0).toUpperCase();

        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <div class="avatar">${initial}</div>
                    <span class="user-name">${user.name}</span>
                </div>
            </td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td>
                <span class="badge ${user.status === 'Active' ? 'active' : 'inactive'}">
                    ${user.status}
                </span>
            </td>
            <td>
                <div class="actions-cell">
                    <button class="action-btn" onclick="editUser('${user._id}')" title="Edit">
                        <i class="fa-regular fa-pen-to-square"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteUser('${user._id}')" title="Delete">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        userTableBody.appendChild(tr);
    });
}

// Search Functionality
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allUsers.filter(u =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term)
    );
    renderUsers(filtered);
});

// Create or Update User
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';

    const isEdit = !!userIdInput.value;
    const url = isEdit ? `${API_URL}/${userIdInput.value}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';

    const userData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        role: roleInput.value,
        status: statusInput.value
    };

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        showToast(isEdit ? 'User updated successfully' : 'User added successfully', 'success');
        closeModal();
        fetchUsers();
    } catch (error) {
        formError.textContent = error.message;
    }
});

// Edit User (Populate Modal)
function editUser(id) {
    const user = allUsers.find(u => u._id === id);
    if (!user) return;

    modalTitle.textContent = 'Edit User';
    userIdInput.value = user._id;
    nameInput.value = user.name;
    emailInput.value = user.email;
    roleInput.value = user.role;
    statusInput.value = user.status;
    formError.textContent = '';

    modalOverlay.classList.add('active');
}

// Delete User
async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete user');

        showToast('User deleted successfully', 'success');
        fetchUsers();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Modal Handlers
function openModal() {
    userForm.reset();
    userIdInput.value = '';
    modalTitle.textContent = 'Add New User';
    formError.textContent = '';

    // Set default values for selects
    roleInput.value = 'User';
    statusInput.value = 'Active';

    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
}

// Close modal on outside click
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

// Helpers
function setLoading(isLoading) {
    if (isLoading) {
        loadingState.style.display = 'flex';
        userTableBody.style.display = 'none';
    } else {
        loadingState.style.display = 'none';
        userTableBody.style.display = '';
    }
}

let toastTimeout;
function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);

    const icon = type === 'success' ? '<i class="fa-regular fa-circle-check"></i>' : '<i class="fa-solid fa-circle-exclamation"></i>';

    toastEl.innerHTML = `${icon} <span>${message}</span>`;
    toastEl.className = `toast show ${type}`;

    toastTimeout = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 3000);
}

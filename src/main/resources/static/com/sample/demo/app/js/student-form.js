async function loadView(viewName) {
    const app = document.getElementById('app');
    let fileName;
    if (viewName === 'login') {
        fileName = 'login-form';
    } else if (viewName === 'signup') {
        fileName = 'sign-up-form';
    } else if (viewName === 'welcome') {
        fileName = 'welcome-page';
    } else if (viewName === 'admin') {
        fileName = 'admin-form';
    } else {
        fileName = viewName;
    }
    const response = await fetch(`com/sample/demo/app/views/${fileName}.html`);
    const html = await response.text();
    app.innerHTML = html;
    if (viewName === 'student-form') {
        const dialogResponse = await fetch(`com/sample/demo/app/views/student-update-form.html`);
        const dialogHtml = await dialogResponse.text();
        app.innerHTML += dialogHtml;
    }
    setActiveMenu(viewName);
    if (viewName === 'student-form') {
        initializeForm();
    } else if (viewName === 'login') {
        initializeLoginForm();
    } else if (viewName === 'welcome') {
        initializeWelcome();
    } else if (viewName === 'signup') {
        initializeSignupForm();
    } else if (viewName === 'admin') {
        initializeAdminPage();
    }
}

let studentsCache = [];
let currentFilter = '';

function initializeNavigation() {
    document.getElementById('homeMenu').addEventListener('click', (e) => {
        e.preventDefault();
        loadView('welcome');
    });

    document.getElementById('addStudentMenu').addEventListener('click', (e) => {
        e.preventDefault();
        loadView('student-form');
    });

    document.getElementById('adminMenu').addEventListener('click', (e) => {
        e.preventDefault();
        loadView('admin');
    });

    document.getElementById('loginMenu').addEventListener('click', (e) => {
        e.preventDefault();
        loadView('login');
    });

    document.getElementById('logoutMenu').addEventListener('click', async (e) => {
        e.preventDefault();
        await fetch('/api/login/logout', { method: 'POST' });
        await updateNavigationState();
        loadView('welcome');
    });

    updateNavigationState();
}

function setActiveMenu(viewName) {
    // Remove active class from all nav-links
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Add active class to the corresponding menu
    let menuId;
    if (viewName === 'welcome') {
        menuId = 'homeMenu';
    } else if (viewName === 'student-form') {
        menuId = 'addStudentMenu';
    } else if (viewName === 'admin') {
        menuId = 'adminMenu';
    } else if (viewName === 'login') {
        menuId = 'loginMenu';
    }

    if (menuId) {
        const menuElement = document.getElementById(menuId);
        if (menuElement) {
            menuElement.classList.add('active');
        }
    }
}

async function updateNavigationState() {
    const response = await fetch('/api/login/status');
    if (!response.ok) {
        return;
    }
    const status = await response.json();
    const authenticated = status.authenticated === true;

    const addStudentMenuItem = document.getElementById('addStudentMenuItem');
    const adminMenuItem = document.getElementById('adminMenuItem');
    const loginMenuItem = document.getElementById('loginMenuItem');
    const logoutMenuItem = document.getElementById('logoutMenuItem');

    if (authenticated) {
        addStudentMenuItem.style.display = 'block';
        adminMenuItem.style.display = 'block';
        loginMenuItem.style.display = 'none';
        logoutMenuItem.style.display = 'block';
    } else {
        addStudentMenuItem.style.display = 'none';
        adminMenuItem.style.display = 'none';
        loginMenuItem.style.display = 'block';
        logoutMenuItem.style.display = 'none';
    }
}

function initializeForm() {
    const form = document.getElementById('studentForm');
    const resetButton = document.getElementById('resetButton');
    const clearButton = document.getElementById('clearButton');
    const searchInput = document.getElementById('searchInput');
    const message = document.getElementById('message');

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const student = {
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            percentage: parseFloat(form.percentage.value)
        };

        const response = await fetch('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(student)
        });

        if (response.ok) {
            showMessage('Student added successfully.', 'success');
            clearForm();
            loadStudents();
        } else {
            showMessage('Failed to add student.', 'danger');
        }
    });

    resetButton.addEventListener('click', () => {
        clearForm();
        hideMessage();
    });

    clearButton.addEventListener('click', async () => {
        await fetch('/api/students', { method: 'DELETE' });
        loadStudents();
    });

    searchInput.addEventListener('input', () => {
        currentFilter = searchInput.value.trim().toLowerCase();
        renderStudentRows();
    });

    document.getElementById('saveUpdateButton').addEventListener('click', async () => {
        const studentId = document.getElementById('saveUpdateButton').getAttribute('data-id');
        const updatedStudent = {
            name: document.getElementById('updateName').value.trim(),
            email: document.getElementById('updateEmail').value.trim(),
            percentage: parseFloat(document.getElementById('updatePercentage').value)
        };
        const response = await fetch(`/api/students/${studentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStudent)
        });
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('updateStudentModal'));
            modal.hide();
            loadStudents();
            showMessage('Student updated successfully.', 'success');
        } else {
            showMessage('Failed to update student.', 'danger');
        }
    });

    loadStudents();
}

async function loadStudents() {
    const response = await fetch('/api/students');
    studentsCache = await response.json();
    renderStudentRows();
}

function renderStudentRows() {
    const tableBody = document.getElementById('studentTableBody');
    const filteredStudents = studentsCache.filter(student =>
        student.name.toLowerCase().includes(currentFilter)
    );
    tableBody.innerHTML = '';

    if (filteredStudents.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="5" class="text-center">No results found</td>
        `;
        tableBody.appendChild(row);
        return;
    }

    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td><a href="#" class="update-link" data-id="${student.id}">${student.name}</a></td>
            <td>${student.email}</td>
            <td>${student.percentage ?? ''}</td>
            <td>
                <button class="remove-btn" data-id="${student.id}" title="Remove">
                    <span class="material-icons">delete</span>
                </button>
            </td>
        `;
        tableBody.appendChild(row);

        const removeBtn = row.querySelector('.remove-btn');
        removeBtn.addEventListener('click', async () => {
            await deleteStudent(student.id);
        });

        const updateLink = row.querySelector('.update-link');
        updateLink.addEventListener('click', async (e) => {
            e.preventDefault();
            await openUpdateModal(student.id);
        });
    });
}

async function deleteStudent(studentId) {
    const response = await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
    if (response.ok) {
        loadStudents();
    }
}

async function openUpdateModal(studentId) {
    const response = await fetch(`/api/students/${studentId}`);
    if (response.ok) {
        const student = await response.json();
        document.getElementById('updateName').value = student.name;
        document.getElementById('updateEmail').value = student.email;
        document.getElementById('updatePercentage').value = student.percentage || '';
        document.getElementById('saveUpdateButton').setAttribute('data-id', studentId);
        const modalElement = document.getElementById('updateStudentModal');
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }
}

function showMessage(text, type) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `alert alert-${type}`;
    message.style.display = 'block';
}

function hideMessage() {
    const message = document.getElementById('message');
    message.style.display = 'none';
}

function clearForm() {
    const form = document.getElementById('studentForm');
    form.reset();
}

function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const loginResetButton = document.getElementById('loginResetButton');
    const signUpButton = document.getElementById('signUpButton');
    const loginMessage = document.getElementById('loginMessage');

    loginForm.addEventListener('submit', async event => {
        event.preventDefault();
        const username = loginForm.username.value.trim();
        const password = loginForm.password.value.trim();

        const response = await fetch('/api/login/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            showLoginMessage('Login successful!', 'success');
            await updateNavigationState();
            setTimeout(() => loadView('student-form'), 1000);
        } else {
            const message = await response.text();
            showLoginMessage(message || 'Invalid username or password.', 'danger');
        }
    });

    loginResetButton.addEventListener('click', () => {
        loginForm.reset();
        hideLoginMessage();
    });

    signUpButton.addEventListener('click', () => {
        loadView('signup');
    });
}

function showLoginMessage(text, type) {
    const message = document.getElementById('loginMessage');
    message.textContent = text;
    message.className = `alert alert-${type}`;
    message.style.display = 'block';
}

function initializeWelcome() {
    const getStartedBtn = document.getElementById('getStartedBtn');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loadView('student-form');
        });
    }
}

function initializeSignupForm() {
    const signupForm = document.getElementById('signupForm');
    const signupResetButton = document.getElementById('signupResetButton');
    const backToLoginButton = document.getElementById('backToLoginButton');
    const signupMessage = document.getElementById('signupMessage');

    signupForm.addEventListener('submit', async event => {
        event.preventDefault();
        const username = signupForm.signupUsername.value.trim();
        const password = signupForm.signupPassword.value;
        const confirmPassword = signupForm.confirmPassword.value;
        const dateOfBirth = signupForm.dateOfBirth.value;

        if (password !== confirmPassword) {
            showSignupMessage('Passwords do not match.', 'danger');
            return;
        }

        const signupData = {
            username: username,
            password: password,
            dateOfBirth: dateOfBirth
        };

        const response = await fetch('/api/login/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });

        if (response.ok) {
            showSignupMessage('Sign up successful! You can now login.', 'success');
            setTimeout(() => loadView('login'), 2000);
        } else {
            const error = await response.text();
            showSignupMessage('Sign up failed: ' + error, 'danger');
        }
    });

    signupResetButton.addEventListener('click', () => {
        signupForm.reset();
        hideSignupMessage();
    });

    backToLoginButton.addEventListener('click', () => {
        loadView('login');
    });
}

function showSignupMessage(text, type) {
    const message = document.getElementById('signupMessage');
    message.textContent = text;
    message.className = `alert alert-${type}`;
    message.style.display = 'block';
}

function hideSignupMessage() {
    const message = document.getElementById('signupMessage');
    message.style.display = 'none';
}

function initializeAdminPage() {
    loadAdminUsers();
}

async function loadAdminUsers() {
    const response = await fetch('/api/admin/users');
    if (!response.ok) {
        const text = await response.text();
        showAdminMessage('Failed to load users: ' + text, 'danger');
        return;
    }
    const users = await response.json();
    renderAdminRows(users);
}

function renderAdminRows(users) {
    const tableBody = document.getElementById('adminUserTableBody');
    tableBody.innerHTML = '';

    if (!users || users.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="4" class="text-center">No users found</td>`;
        tableBody.appendChild(row);
        return;
    }

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.dateOfBirth || ''}</td>
            <td>
                <div class="input-group">
                    <input type="password" class="form-control admin-password-input" placeholder="New password" data-user-id="${user.id}">
                    <button class="btn btn-primary btn-sm update-password-btn" data-user-id="${user.id}">Update</button>
                </div>
            </td>
            <td>
                <button class="btn btn-danger btn-sm delete-user-btn" data-user-id="${user.id}" title="Delete User">
                    <span class="material-icons">delete</span>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    tableBody.querySelectorAll('.update-password-btn').forEach(button => {
        button.addEventListener('click', async () => {
            const userId = button.dataset.userId;
            const input = document.querySelector(`.admin-password-input[data-user-id="${userId}"]`);
            const newPassword = input.value.trim();
            if (!newPassword) {
                showAdminMessage('Please enter a new password.', 'danger');
                return;
            }
            const response = await fetch(`/api/admin/users/${userId}/password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: newPassword })
            });
            if (response.ok) {
                showAdminMessage('Password updated successfully.', 'success');
                input.value = '';
            } else {
                const error = await response.text();
                showAdminMessage('Update failed: ' + error, 'danger');
            }
        });
    });

    tableBody.querySelectorAll('.delete-user-btn').forEach(button => {
        button.addEventListener('click', async () => {
            const userId = button.dataset.userId;
            const response = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
            if (response.ok) {
                showAdminMessage('User deleted successfully.', 'success');
                loadAdminUsers();
            } else {
                const error = await response.text();
                showAdminMessage('Delete failed: ' + error, 'danger');
            }
        });
    });
}

function showAdminMessage(text, type) {
    const message = document.getElementById('adminMessage');
    if (!message) {
        return;
    }
    message.textContent = text;
    message.className = `alert alert-${type}`;
    message.style.display = 'block';
}

initializeNavigation();
loadView('welcome');

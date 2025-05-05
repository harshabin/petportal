// Admin credentials (for demo - replace with server-side auth in production)
const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "admin123"
};

document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');
    
    // Clear previous errors
    errorElement.textContent = '';
    
    // Validation
    if (!username || !password) {
        errorElement.textContent = 'Please enter both username and password';
        return;
    }

    // Authentication check
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Store session and redirect
        localStorage.setItem('adminLoggedIn', 'true');
        window.location.href = 'admin-dashboard.html';
    } else {
        errorElement.textContent = 'Invalid username or password';
        // Clear password field only
        document.getElementById('password').value = '';
    }
});

// Check if already logged in
if (localStorage.getItem('adminLoggedIn') === 'true' && 
    window.location.pathname.includes('admin-login.html')) {
    window.location.href = 'admin-dashboard.html';
}
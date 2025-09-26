document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('admin-login-form');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        errorMessage.textContent = '';

        const payload = {
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
        };

        lib.post({
            url: `${API_BASE_URL}/admin/auth/login`,
            data: JSON.stringify(payload),
            success: (data) => {
                const userData = {
                    fullname: data.user.fullName,
                    role: data.user.role,
                    email: data.user.email
                };
                localStorage.setItem("adminJwtToken", data.token);
                localStorage.setItem("adminUserData", JSON.stringify(userData));

                window.location.href = '../admin/index.html';
            },
            error: (err) => {
                errorMessage.textContent = err.message || 'Sai thông tin đăng nhập hoặc không có quyền truy cập.';
            }
        });
    });
});
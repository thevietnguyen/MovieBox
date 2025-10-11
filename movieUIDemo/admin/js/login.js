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
                console.error('Đăng nhập thất bại:', err);
                const status = err?.response?.status ?? err?.status ?? null;
                let msg =
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    (typeof err?.response?.data === 'string' ? err.response.data : null) ||
                    (typeof err?.message === 'string' && err.message !== 'Lỗi không xác định.' ? err.message : null);
                if (!msg) {
                    if (status === 401) msg = 'Sai email hoặc mật khẩu.';
                    else if (status === 403) msg = 'Không có quyền truy cập (tài khoản không phải ADMIN/STAFF hoặc bị chặn).';
                    else msg = 'Không thể đăng nhập. Vui lòng thử lại.';
                }
                errorMessage.textContent = msg;
            }
        });
    });
});
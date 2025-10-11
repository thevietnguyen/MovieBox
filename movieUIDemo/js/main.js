function normalizeBaseURL() {
    const currentPath = window.location.pathname;
    let baseURL = '.';
    if (currentPath.includes('/pages/')) {
        baseURL = '..';
    }
    document.querySelectorAll('a[href*="{BASE_URL}"]').forEach(link => {
        const originalHref = link.getAttribute('href');
        link.setAttribute('href', originalHref.replace('{BASE_URL}', baseURL));
    });
}

function getBasePath() {
    if (window.location.pathname.includes('/pages/')) {
        return '..';
    }
    return '.';
}

document.addEventListener("DOMContentLoaded", function () {
    const authApi = {
        register: (registerData, callbacks) => {
            lib.post({
                url: `${API_BASE_URL}/auth/register`,
                data: JSON.stringify(registerData),
                ...callbacks
            });
        },
        login: (loginCredentials, callbacks) => {
            lib.post({
                url: `${API_BASE_URL}/auth/login`,
                data: JSON.stringify(loginCredentials),
                ...callbacks
            });
        }
    };

    function normalizeAllBaseUrls() {
        const basePath = window.getBasePath(); // Gọi hàm global
        document.querySelectorAll('[href*="{BASE_URL}"], [src*="{BASE_URL}"]').forEach(el => {
            const attribute = el.hasAttribute('href') ? 'href' : 'src';
            const originalValue = el.getAttribute(attribute);
            el.setAttribute(attribute, originalValue.replace('{BASE_URL}', basePath));
        });
    }

    function updateHeaderUI(isLoggedIn, userData = null) {
        const loggedOutView = document.getElementById('auth-actions-logged-out');
        const loggedInView = document.getElementById('auth-actions-logged-in');
        if (!loggedOutView || !loggedInView) return;
        if (isLoggedIn && userData) {
            loggedOutView.style.display = 'none';
            loggedInView.style.display = 'flex';
            const fullnameSpan = document.getElementById('header-fullname');
            if (fullnameSpan) fullnameSpan.textContent = userData.fullname;
        } else {
            loggedOutView.style.display = 'flex';
            loggedInView.style.display = 'none';
        }
    }

    function checkLoginStatus() {
        try {
            const token = localStorage.getItem('jwtToken');
            const userDataString = localStorage.getItem('userData');
            if (token && userDataString) {
                const userData = JSON.parse(userDataString);
                updateHeaderUI(true, userData);
            } else {
                updateHeaderUI(false);
            }
        } catch (error) {
            console.error("Lỗi khi đọc trạng thái đăng nhập:", error);
            updateHeaderUI(false);
        }
    }

    function initializeAuthForms() {
        const registerForm = document.getElementById("register-form");
        if (registerForm) {
            registerForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const payload = {
                    fullname: document.getElementById("reg-fullname").value.trim(),
                    email: document.getElementById("reg-email").value.trim(),
                    phoneNumber: document.getElementById("req-phone-number").value.trim(),
                    password: document.getElementById("reg-password").value,
                    confirmPassword: document.getElementById("reg-confirm-password").value
                };
                authApi.register(payload, {
                    success: (response) => {
                        lib.showNotify({
                            type: 'success',
                            title: 'Đăng Ký Thành Công',
                            message: 'Tài khoản của bạn đã được tạo. Vui lòng đăng nhập để tiếp tục.'
                        });
                        openLoginPopup();
                        closeAllPopups();


                        lib.showNotify({
                            type: 'success',
                            title: 'Đăng Ký Thành Công',
                            message: 'Tài khoản của bạn đã được tạo. Vui lòng đăng nhập để tiếp tục.'
                        });

                        const notifyPopup = document.getElementById('notify-popup');
                        if (notifyPopup) {

                            const observer = new MutationObserver((mutationsList, obs) => {
                                for (const mutation of mutationsList) {

                                    if (mutation.attributeName === 'class' && !notifyPopup.classList.contains('active')) {

                                        openLoginPopup();
                                        obs.disconnect();
                                        return;
                                    }
                                }
                            });

                            observer.observe(notifyPopup, { attributes: true });
                        }
                    },
                    error: (error) => {
                        console.error("Lỗi đăng ký:", error);
                        lib.showNotify({
                            type: 'error',
                            title: 'Đăng Ký Thất Bại',
                            message: error.message || 'Đã có lỗi xảy ra, vui lòng thử lại.'
                        });
                    }
                });
            });
        }
        // form Đăng Nhập
        const loginForm = document.getElementById("login-form");
        if (loginForm) {
            loginForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const payload = {
                    email: document.getElementById("email").value.trim(),
                    password: document.getElementById("password").value
                };
                authApi.login(payload, {
                    success: (data) => {
                        if (data.token) {
                            const userData = {
                                fullname: data.user.fullName,
                                role: data.user.role,
                                email: data.user.email
                            };
                            // 1. Lưu token cho trang USER
                            localStorage.setItem("jwtToken", data.token);
                            localStorage.setItem("userData", JSON.stringify(userData));

                            updateHeaderUI(true, userData);
                            closeAllPopups();

                            if (userData.role?.toUpperCase() === "ADMIN" || userData.role?.toUpperCase() === "STAFF") {
                                // === THÊM VÀO ĐÂY ===
                                // 2. Đồng thời lưu token cho trang ADMIN để tab mới có thể đọc được
                                localStorage.setItem("adminJwtToken", data.token);
                                localStorage.setItem("adminUserData", JSON.stringify(userData));
                                // ======================

                                const basePath = getBasePath();
                                window.open(`${basePath}/admin/index.html`, '_blank');
                            }
                        } else {
                            lib.showNotify({
                                type: 'error',
                                title: 'Đăng Nhập Thất Bại',
                                message: 'Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.'
                            });
                        }
                    },
                    // error: (error) => {
                    //     console.error("Lỗi đăng nhập:", error);
                    //     lib.showNotify({
                    //         type: 'error',
                    //         title: 'Đăng Nhập Thất Bại',
                    //         message: error.message || 'Sai email hoặc mật khẩu. Vui lòng thử lại.'
                    //     });
                    // }
                    error: (err) => {
                        console.error("Lỗi đăng nhập:", err);

                        const msg =
                            // axios/fetch JSON
                            err?.response?.data?.message ||
                            err?.response?.data?.error ||
                            // text thuần hoặc Spring error page (HTML)
                            (typeof err?.response?.data === 'string' ? err.response.data : null) ||
                            // lỗi mặc định
                            'Sai email hoặc mật khẩu. Vui lòng thử lại.';

                        lib.showNotify({
                            type: 'error',
                            title: 'Đăng Nhập Thất Bại',
                            message: msg
                        });
                    }
                });
            });
        }
    }

    function initializePopupLogic() {
        const loginPopup = document.getElementById('login-popup');
        const registerPopup = document.getElementById('register-popup');
        if (!loginPopup || !registerPopup) return;
        document.querySelectorAll('.js-open-popup, #login-trigger-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = btn.dataset.popupTarget;
                if (targetId === '#login-popup') openLoginPopup();
            });
        });

        document.body.addEventListener('click', function (e) {
            if (e.target.matches('.close-popup, .close-modal-btn')) {
                const popupToClose = e.target.closest('.popup-overlay, .modal-overlay');
                if (popupToClose) {
                    popupToClose.classList.remove('show', 'active');
                }
            }
            if (e.target.matches('.popup-overlay, .modal-overlay')) {
                if (e.target.id !== 'notify-popup') {
                    e.target.classList.remove('show', 'active');
                }
            }
        });


        document.getElementById('switch-to-register').addEventListener('click', openRegisterPopup);
        document.getElementById('switch-to-login').addEventListener('click', openLoginPopup);
        document.querySelectorAll('.close-popup').forEach(button => button.addEventListener('click', closeAllPopups));
        document.querySelectorAll('.popup-overlay:not(#notify-popup)').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeAllPopups();
            });
        });
    }

    function initializeNotifyPopupLogic() {
        const notifyPopup = document.getElementById('notify-popup');
        if (!notifyPopup) return;
        const closeButtons = notifyPopup.querySelectorAll('.close-modal-btn');
        const closeNotify = () => {
            notifyPopup.classList.remove('active');
        };

        closeButtons.forEach(btn => {
            btn.addEventListener('click', closeNotify);
        });
        notifyPopup.addEventListener('click', (e) => {
            if (e.target === notifyPopup) {
                closeNotify();
            }
        });
    }


    function closeAllPopups() {
        const loginPopup = document.getElementById('login-popup');
        const registerPopup = document.getElementById('register-popup');
        if (loginPopup) loginPopup.classList.remove('show');
        if (registerPopup) registerPopup.classList.remove('show');
    }
    function openLoginPopup(e) {
        if (e) e.preventDefault();
        closeAllPopups();
        document.getElementById('login-popup')?.classList.add('show');
    }

    function openRegisterPopup(e) {
        if (e) e.preventDefault();
        closeAllPopups();
        document.getElementById('register-popup')?.classList.add('show');
    }

    function setActiveNavLink() {
        const navLinks = document.querySelectorAll('.nav-links a');
        let currentPage = window.location.pathname.split('/').pop();
        if (currentPage === '' || currentPage === 'index.html') {
            currentPage = 'index.html';
        }
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').endsWith(currentPage)) {
                link.classList.add('active');
            }
        });
    }

    function initializeUserMenu() {
        const trigger = document.getElementById('user-menu-trigger');
        const dropdown = document.getElementById('user-menu-dropdown');
        if (!trigger || !dropdown) return;
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
            trigger.classList.toggle('active');
        });
        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
                dropdown.classList.remove('show');
                trigger.classList.remove('active');
            }
        });
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('userData');
                window.location.reload();
            });
        }
    }

    function initializeStorageListener() {
        window.addEventListener('storage', function (event) {
            console.log('Storage changed in another tab:', event.key);
            if (event.key === 'jwtToken' || event.key === 'userData') {
                checkLoginStatus();
            }
        });
    }

    window.getBasePath = function() {
        const { origin, pathname, port } = window.location;
        const parts = pathname.split('/').filter(Boolean);
        if (port === '63342' && parts.length > 0) {
            return `/${parts[0]}`; // => /movieUIDemo
        }
        return ''; // => Gốc là /
    };


    const headerPlaceholder = document.getElementById('header-placeholder');
    const footerPlaceholder = document.getElementById('footer-placeholder');
    const fetchHeader = headerPlaceholder ? fetch('/pages/header.html').then(res => res.text()) : Promise.resolve(null);
    const fetchFooter = footerPlaceholder ? fetch('/pages/footer.html').then(res => res.text()) : Promise.resolve(null);
    Promise.all([fetchHeader, fetchFooter])
        .then(([headerData, footerData]) => {
            if (headerData) headerPlaceholder.innerHTML = headerData;
            if (footerData) footerPlaceholder.innerHTML = footerData;

            console.log("Header/Footer đã tải xong. Bắt đầu khởi tạo sự kiện.");
            initializePopupLogic();
            setActiveNavLink();
            initializeAuthForms();
            checkLoginStatus();
            initializeUserMenu();
            initializeNotifyPopupLogic();
            initializeStorageListener();
            normalizeBaseURL();

            const currentPage = window.location.pathname.split('/').pop();
            if (currentPage === '' || currentPage === 'index.html') {
                if (typeof initializeHomepage === 'function') {
                    initializeHomepage();
                }
            }

            console.log("Tất cả các script đã được khởi tạo thành công.");
        })
        .catch(error => console.error('Lỗi nghiêm trọng khi tải header/footer:', error));
});
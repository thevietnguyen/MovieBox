const userApi = {
    /**
     * @param {object} callbacks
     */
    getProfile: (callbacks) => {
        lib.get({
            url: `${API_BASE_URL}/users/me`,
            ...callbacks
        });
    },

    /**
     * @param {object} updateData - cập nhật { fullName, phoneNumber }.
     * @param {object} callbacks - complete, error.
     */
    updateProfile: (updateData, callbacks) => {
        lib.patch({
            url: `${API_BASE_URL}/users/me`,
            data: JSON.stringify(updateData),
            ...callbacks
        });
    },

    changePassword: (passwordData, callbacks) => {
        lib.put({
            url: `${API_BASE_URL}/users/me/password-change`,
            data: JSON.stringify(passwordData),
            ...callbacks
        });
    },

    getBookingHistory: (callbacks) => {
        lib.get({
            url: `${API_BASE_URL}/bookings/my-history`,
            ...callbacks
        });
    },
    repayBooking: (bookingId, paymentMethod, clientReturnUrl, callbacks) => {
        lib.post({
            url: `${API_BASE_URL}/bookings/${bookingId}/repay`,
            data: JSON.stringify({ paymentMethod, clientReturnUrl }),
            ...callbacks
        });
    },
};

document.addEventListener("DOMContentLoaded", function () {


    const tabs = document.querySelectorAll('.account-tab');
    const contentBlocks = document.querySelectorAll('.content-block');

    function showTab(targetId) {
        const idToShow = targetId || 'profile-content';

        tabs.forEach(t => t.classList.remove('active'));
        contentBlocks.forEach(c => c.style.display = 'none');

        const tabToActivate = document.querySelector(`.account-tab[data-target="${idToShow}"]`);
        const contentToShow = document.getElementById(idToShow);

        if (tabToActivate && contentToShow) {
            tabToActivate.classList.add('active');
            contentToShow.style.display = 'block';
        } else {
            document.querySelector('.account-tab[data-target="profile-content"]').classList.add('active');
            document.getElementById('profile-content').style.display = 'block';
        }
    }

    function handleHashChange() {
        const targetId = window.location.hash.substring(1);
        showTab(targetId);
    }
    tabs.forEach(tab => {
        tab.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.dataset.target;
            window.location.hash = targetId;
        });
    });
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    const initialHash = window.location.hash.substring(1);
    showTab(initialHash);
    const changePasswordForm = document.getElementById('change-password-form');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const payload = {
                oldPassword: this.elements['oldPassword'].value,
                newPassword: this.elements['newPassword'].value,
                confirmPassword: this.elements['confirmPassword'].value
            };
            if (payload.newPassword !== payload.confirmPassword) {
                lib.showNotify({
                    type: 'error',
                    title: 'Mật khẩu xác nhận không khớp',
                    message: 'Mật khẩu xác nhận không khớp.'
                });
                return;
            }
            userApi.changePassword(payload, {
                success: (response) => {
                    // alert(response.message || "Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
                    lib.showNotify({
                        type: 'success',
                        title: 'Thành công',
                        message: response.message || "Đổi mật khẩu thành công! Bạn sẽ được chuyển hướng để đăng nhập lại."
                    });
                    setTimeout(() => {
                        localStorage.removeItem('jwtToken');
                        localStorage.removeItem('userData');
                        window.location.href = '../index.html';
                    }, 3000);
                },
                error: (error) =>
                    // alert(`Đổi mật khẩu thất bại: ${error.message}`)
                    lib.showNotify({
                        type: 'error',
                        title: 'Đổi mật khẩu thất bại',
                        message: `Đổi mật khẩu thất bại: ${error.message}`
                    }),
            });
        });
    }

    // function renderBookingHistory(bookings) {
    //     const container = document.getElementById('booking-history-list');
    //     if (!container) return;
    //
    //     container.innerHTML = '';
    //
    //     if (!bookings || bookings.length === 0) {
    //         container.innerHTML = '<p class="no-history-message">Bạn chưa có lịch sử đặt vé nào.</p>';
    //         return;
    //     }
    //
    //     bookings.forEach(booking => {
    //         const bookingDate = new Date(booking.bookingTime).toLocaleDateString('vi-VN');
    //         const showtime = new Date(booking.startTime).toLocaleString('vi-VN', {
    //             day: '2-digit',
    //             month: '2-digit',
    //             year: 'numeric',
    //             hour: '2-digit',
    //             minute: '2-digit'
    //         });
    //         const formattedPrice = new Intl.NumberFormat('vi-VN', {
    //             style: 'currency',
    //             currency: 'VND'
    //         }).format(booking.totalPrice);
    //
    //         let statusClass = '';
    //         let statusText = 'Đã thanh toán';
    //         if (booking.status.toLowerCase() === 'paid') {
    //             statusClass = 'status-paid';
    //             statusText = 'Đã thanh toán';
    //         } else if (booking.status.toLowerCase() === 'cancelled') {
    //             statusClass = 'status-cancelled';
    //             statusText = 'Đã hủy';
    //         }
    //
    //         const ticketHTML = `
    //             <div class="booking-ticket">
    //                 <div class="ticket-poster">
    //                     <img src="${booking.posterUrl || '../images/placeholder.png'}" alt="${booking.movieTitle}">
    //                 </div>
    //                 <div class="ticket-details">
    //                     <h4 class="ticket-movie-title">${booking.movieTitle}</h4>
    //                     <p class="ticket-info"><i class="fas fa-map-marker-alt"></i> ${booking.cinemaName} - ${booking.roomName}</p>
    //                     <p class="ticket-info"><i class="fas fa-calendar-alt"></i> ${showtime}</p>
    //                     <p class="ticket-info"><i class="fas fa-couch"></i> Ghế: <strong>${booking.seats}</strong></p>
    //                     <div class="ticket-footer">
    //                         <span class="ticket-price">${formattedPrice}</span>
    //                         <span class="ticket-booking-date">Đặt ngày: ${bookingDate}</span>
    //                     </div>
    //                 </div>
    //                 <div class="ticket-status ${statusClass}">${statusText}</div>
    //                 ${booking.qrCodeUrl ? `<a href="${booking.qrCodeUrl}" target="_blank" class="ticket-qr-link"><i class="fas fa-qrcode"></i></a>` : ''}
    //             </div>
    //         `;
    //         container.insertAdjacentHTML('beforeend', ticketHTML);
    //     });
    // }

    function renderBookingHistory(bookings) {
        const container = document.getElementById('booking-history-list');
        if (!container) return;

        container.innerHTML = '';

        if (!bookings || bookings.length === 0) {
            container.innerHTML = '<p class="no-history-message">Bạn chưa có lịch sử đặt vé nào.</p>';
            return;
        }

        bookings.forEach(booking => {
            const bookingDate = new Date(booking.bookingTime).toLocaleDateString('vi-VN');
            const showtime = new Date(booking.startTime).toLocaleString('vi-VN', {
                day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
            });
            const formattedPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
                .format(booking.totalPrice);

            // Xử lý trạng thái
            const st = (booking.status || '').toLowerCase();
            let statusClass = 'status-paid';
            let statusText = 'Đã thanh toán';
            if (st === 'cancelled') {
                statusClass = 'status-cancelled';
                statusText   = 'Đã hủy';
            } else if (st === 'unpaid') {
                statusClass = 'status-unpaid';
                statusText   = 'Chưa thanh toán';
            }

            // Ghế hiển thị: ưu tiên booking.seats (tickets); fallback reservedSeatNames nếu backend trả
            const seatText = booking.seats
                || (Array.isArray(booking.reservedSeatNames) ? booking.reservedSeatNames.join(', ') : '');

            // Nút “Thanh toán lại” chỉ hiện khi UNPAID
            const repayControls = (st === 'unpaid') ? `
            <div class="repay-actions">
              <button class="btn btn-primary btn-sm btn-repay" data-id="${booking.id}" data-method="VNPAY">
                <i class="fas fa-wallet"></i> Thanh toán lại (VNPay)
              </button>
              <button class="btn btn-outline-primary btn-sm btn-repay" data-id="${booking.id}" data-method="ZALOPAY">
                <i class="fas fa-bolt"></i> ZaloPay
              </button>
            </div>
        ` : '';

            const ticketHTML = `
            <div class="booking-ticket">
                <div class="ticket-poster">
                    <img src="${booking.posterUrl || '../images/placeholder.png'}" alt="${booking.movieTitle}">
                </div>
                <div class="ticket-details">
                    <h4 class="ticket-movie-title">${booking.movieTitle}</h4>
                    <p class="ticket-info"><i class="fas fa-map-marker-alt"></i> ${booking.cinemaName} - ${booking.roomName}</p>
                    <p class="ticket-info"><i class="fas fa-calendar-alt"></i> ${showtime}</p>
                    <p class="ticket-info"><i class="fas fa-couch"></i> Ghế: <strong>${seatText}</strong></p>
                    <div class="ticket-footer">
                        <span class="ticket-price">${formattedPrice}</span>
                        <span class="ticket-booking-date">Đặt ngày: ${bookingDate}</span>
                    </div>
                    ${repayControls}
                </div>
                <div class="ticket-status ${statusClass}">${statusText}</div>
                ${booking.qrCodeUrl ? `<a href="${booking.qrCodeUrl}" target="_blank" class="ticket-qr-link"><i class="fas fa-qrcode"></i></a>` : ''}
            </div>
        `;
            container.insertAdjacentHTML('beforeend', ticketHTML);
        });
    }


    function populateUserData(userData) {
        if (!userData) return;

        console.log("Populating user data:", userData);
        const userFullNameSidebar = document.getElementById('user-fullname');
        if (userFullNameSidebar) userFullNameSidebar.textContent = userData.fullName || 'Không có tên';

        const userEmailSidebar = document.getElementById('user-email');
        if (userEmailSidebar) userEmailSidebar.textContent = userData.email || '';

        const profileFullNameInput = document.getElementById('profile-fullname');
        if (profileFullNameInput) profileFullNameInput.value = userData.fullName || '';

        const profileEmailInput = document.getElementById('profile-email');
        if (profileEmailInput) profileEmailInput.value = userData.email || '';

        const profilePhoneInput = document.getElementById('profile-phone');
        if (profilePhoneInput) profilePhoneInput.value = userData.phoneNumber || '';
    }

    function loadUserProfile() {
        const token = localStorage.getItem('jwtToken');
        if (!token) {
            // alert("Vui lòng đăng nhập để xem thông tin tài khoản.");
            lib.showNotify({
                type: 'error',
                title: 'Không tải được thông tin tài khoản',
                message: 'Vui lòng đăng nhập để xem thông tin tài khoản'
            });
            window.location.href = '../index.html';
            return;
        }

        userApi.getProfile({
            success: function (userData) {

                try {
                    populateUserData(userData);
                    userApi.getBookingHistory({
                    success: function(bookings) {
                        renderBookingHistory(bookings);
                    },
                    error: function(err) {
                        console.error("Lỗi khi tải lịch sử đặt vé:", err);
                        document.getElementById('booking-history-list').innerHTML = 
                            '<p class="no-history-message error">Không thể tải lịch sử đặt vé. Vui lòng thử lại sau.</p>';
                    }
                });
                } catch (e) {
                    console.error("Lỗi khi hiển thị dữ liệu người dùng lên giao diện:", e);
                    lib.showNotify({
                        type: 'error',
                        title: 'Lỗi hiển thị',
                        message: 'Đã xảy ra lỗi khi hiển thị thông tin của bạn. Vui lòng thử lại.'
                    })
                    // alert("Đã xảy ra lỗi khi hiển thị thông tin của bạn. Vui lòng thử lại.");
                }
            },
            error: function (error) {
                console.error("Failed to fetch user profile:", error);
                // alert(`Không thể tải thông tin cá nhân: ${error.message}.`);
                lib.showNotify({
                    type: 'error',
                    title: 'Không tải được thông tin tài khoản',
                    message: `Không thể tải thông tin cá nhân: ${error.message}.`
                });
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('userData');
                window.location.href = '../index.html';
            }
        });
    }

    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const payload = {
                fullName: document.getElementById('profile-fullname').value.trim(),
                phoneNumber: document.getElementById('profile-phone').value.trim()
            };

            console.log("Sending update payload:", payload);

            userApi.updateProfile(payload, {
                success: function (updatedUserData) {
                    // alert('Cập nhật thông tin thành công!');
                    lib.showNotify({
                        type: 'success',
                        title: 'Thành công',
                        message: 'Cập nhật thông tin thành công.'
                    });
                    populateUserData(updatedUserData);

                    try {
                        const localUserData = JSON.parse(localStorage.getItem('userData'));
                        if (localUserData) {
                            localUserData.fullname = updatedUserData.fullName;
                            localStorage.setItem('userData', JSON.stringify(localUserData));
                            document.getElementById('header-fullname').textContent = updatedUserData.fullName;
                        }
                    } catch (e) {
                        console.error("Lỗi cập nhật localStorage:", e);
                    }
                },
                error: function (error) {
                    console.error("Update failed:", error);
                    if (error.fullName || error.phoneNumber) {
                        let errorMessage = "Vui lòng kiểm tra lại thông tin:\n";
                        if (error.fullName) errorMessage += `- Họ tên: ${error.fullName}\n`;
                        if (error.phoneNumber) errorMessage += `- Số điện thoại: ${error.phoneNumber}\n`;
                        alert(errorMessage);
                        lib.showNotify({
                            type: 'error',
                            title: 'Thất bại',
                            message: `Vui lòng kiểm tra lại thông tin: ${errorMessage}.`
                        });
                    } else {
                        alert(`Cập nhật thất bại: ${error.message || 'Vui lòng thử lại.'}`);
                        lib.showNotify({
                            type: 'error',
                            title: 'Thất bại',
                            message: `Cập nhật thất bại: ${error.message || 'Vui lòng thử lại.'}`
                        });
                    }
                }
            });
        });
    }
    const accountLogoutBtn = document.getElementById('account-logout-btn');
    if (accountLogoutBtn) {
        accountLogoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const token = localStorage.getItem('jwtToken');
            if (token) {
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('userData');
                // alert("Bạn đã đăng xuất thành công.");
                window.location.href = '../index.html';
            }
        });
    }

    loadUserProfile();
});

document.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn-repay');
    if (!btn) return;

    const bookingId = btn.dataset.id;
    const method    = (btn.dataset.method || 'VNPAY').toUpperCase();

    // Return URL chuẩn cho 63342 (JetBrains) & Live Server
    const isJetBrains = window.location.port === '63342';
    const proj = isJetBrains ? '/' + window.location.pathname.split('/')[1] : '';
    const clientReturnUrl = `${window.location.origin}${proj}/pages/booking-result.html`;

    const oldHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tạo liên kết...';

    userApi.repayBooking(bookingId, method, clientReturnUrl, {
        success: function (res) {
            const url =
                res?.paymentUrl ||
                res?.url ||
                res?.order_url ||
                (res?.data && (res.data.paymentUrl || res.data.url || res.data.order_url));

            if (!url) {
                lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không nhận được liên kết thanh toán.' });
                return;
            }

            window.open(url, '_blank');
            lib.showNotify({
                type: 'success',
                title: 'Liên kết đã sẵn sàng',
                message: 'Vui lòng hoàn tất thanh toán trong tab mới.'
            });
        },
        error: function (err) {
            console.error(err);
            const msg = err?.responseJSON?.message || err?.message || 'Không thể tạo liên kết thanh toán.';
            if (msg.toLowerCase().includes('already booked')) {
                lib.showNotify({ type: 'error', title: 'Ghế đã được mua', message: 'Một hoặc nhiều ghế đã bị mua. Vui lòng đặt lại ghế khác.' });
            } else {
                lib.showNotify({ type: 'error', title: 'Lỗi', message: msg });
            }
        },
        complete: function () {
            btn.disabled = false;
            btn.innerHTML = oldHtml;
        }
    });
});


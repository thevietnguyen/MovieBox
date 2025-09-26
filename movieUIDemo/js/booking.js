document.addEventListener('DOMContentLoaded', () => {
    const bookingApi = {
        getShowtimeDetails: (showtimeId, callbacks) => {
            lib.get({
                url: `${API_BASE_URL}/showtimes/${showtimeId}`,
                ...callbacks
            });
        },
        createBooking: (bookingData, callbacks) => {
            lib.post({
                url: `${API_BASE_URL}/bookings/create`,
                data: JSON.stringify(bookingData),
                ...callbacks
            });
        },

        checkBookingStatus: (bookingId, callbacks) => {
            lib.get({ url: `${API_BASE_URL}/bookings/${bookingId}/status`, ...callbacks });
        },
        simulateZaloPaySuccess: (bookingId, callbacks) => {
            lib.post({ url: `${API_BASE_URL}/public/payment/zalopay-simulate-success/${bookingId}`, ...callbacks });
        }
    };

    const bookingConfirmationSection = document.querySelector('.booking-confirmation-section');
    const bookingDetailsContainer = document.getElementById('booking-details-container');
    const confirmButton = document.getElementById('confirm-purchase-btn');
    const paymentOptions = document.querySelectorAll('.payment-option');
    let pendingBooking = null;


    function renderBookingDetails() {
        if (!pendingBooking) {
            bookingDetailsContainer.innerHTML = '<p class="error-message">Không tìm thấy thông tin đặt vé. Vui lòng quay lại và chọn lại suất chiếu.</p>';
            return;
        }
        bookingApi.getShowtimeDetails(pendingBooking.showtimeId, {
            success: (showtimeDetails) => {
                const showtimeDate = new Date(showtimeDetails.startTime);
                const bookingHtml = `
                    <div class="booking-info-card">
                        <h3>${showtimeDetails.movieTitle}</h3>
                        <p><i class="fas fa-landmark"></i> ${showtimeDetails.cinemaName} | ${showtimeDetails.roomName}</p>
                        <p><i class="fas fa-calendar-day"></i> ${showtimeDate.toLocaleDateString('vi-VN')}</p>
                        <p><i class="fas fa-clock"></i> ${showtimeDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div class="booking-summary-card">
                        <h4>Tóm tắt đơn hàng</h4>
                        <div class="summary-item">
                            <span>Ghế đã chọn:</span>
                            <span class="summary-value">${pendingBooking.seatNames.join(', ')}</span>
                        </div>
                        <div class="summary-item">
                            <span>Số lượng vé:</span>
                            <span class="summary-value">${pendingBooking.seatIds.length}</span>
                        </div>
                        <div class="summary-item total">
                            <span>TỔNG CỘNG:</span>
                            <span class="summary-value total-price">${pendingBooking.total.toLocaleString('vi-VN')} VNĐ</span>
                        </div>
                    </div>
                `;
                bookingDetailsContainer.innerHTML = bookingHtml;
                confirmButton.disabled = false;
            },
            error: () => {
                bookingDetailsContainer.innerHTML = '<p class="error-message">Không thể tải chi tiết suất chiếu.</p>';
            }
        });
    }



    function showPendingPaymentMessage(bookingId) {
        const pendingMessage = `Đơn hàng #${bookingId} của bạn đã được tạo! Vui lòng hoàn tất thanh toán trong tab mới.`;
        document.querySelector('main.container').innerHTML = `
            <div class="booking-success-container">
                <i class="fas fa-hourglass-half" style="color: #f39c12;"></i>
                <h2>Đang chờ thanh toán...</h2>
                <p>${pendingMessage}</p>
                <a href="/" class="btn btn-primary">Quay về trang chủ</a>
            </div>
        `;
    }

    function showSuccessMessage(bookingId) {
        const successMessage = `Thanh toán cho đơn hàng <strong>#${bookingId}</strong> đã được xác nhận thành công!`;
        document.querySelector('main.container').innerHTML = `
            <div class="booking-success-container">
                <i class="fas fa-check-circle" style="color: #28a745;"></i>
                <h2>Thanh toán thành công!</h2>
                <p>${successMessage}</p>
                <a href="/" class="btn btn-primary">Quay về trang chủ</a>
            </div>
        `;
    }

    function showPaymentError(gatewayName) {
        lib.showNotify({ type: 'error', title: 'Lỗi', message: `Không thể tạo đơn hàng ${gatewayName}. Vui lòng thử lại.` });
        confirmButton.disabled = false;
        confirmButton.textContent = 'Xác nhận và Thanh toán';
    }

    function initializeBookingPage() {
        const bookingDataString = sessionStorage.getItem('pendingBooking');
        if (bookingDataString) {
            pendingBooking = JSON.parse(bookingDataString);
            renderBookingDetails();
        } else {
            renderBookingDetails(); // Sẽ hiển thị lỗi "không tìm thấy thông tin"
        }

        // Gán sự kiện cho các nút chọn phương thức thanh toán
        // paymentOptions.forEach(option => {
        //     option.addEventListener('click', () => {
        //         paymentOptions.forEach(opt => opt.classList.remove('active'));
        //         option.classList.add('active');
        //         option.querySelector('input[type="radio"]').checked = true;
        //
        //         const selectedPaymentMethod = option.querySelector('input[type="radio"]').value;
        //         if (selectedPaymentMethod.startsWith('ONLINE')) {
        //             confirmButton.textContent = 'Xác nhận và Thanh toán';
        //         } else {
        //             confirmButton.textContent = 'Xác nhận Giữ Chỗ';
        //         }
        //     });
        // });

        const paymentOptions = document.querySelectorAll('.payment-option');
        paymentOptions.forEach(option => {
            option.addEventListener('click', () => {
                paymentOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
                option.querySelector('input[type="radio"]').checked = true;
            });
        });

        // Gán sự kiện cho nút xác nhận cuối cùng
        confirmButton.addEventListener('click', () => {
            if (!pendingBooking) return;

            confirmButton.disabled = true;
            confirmButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';

            const selectedPaymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
            const bookingRequest = {
                showtimeId: pendingBooking.showtimeId,
                seatIds: pendingBooking.seatIds,
                paymentMethod: selectedPaymentMethod,
                // clientReturnUrl: window.location.origin + '/pages/booking-result.html',
                holdToken: pendingBooking.holdToken
            };

            bookingApi.createBooking(bookingRequest, {
                success: (response) => {
                    sessionStorage.removeItem('pendingBooking');
                    const paymentUrl = response.paymentUrl || response.order_url; // ZaloPay dùng 'order_url'
                    const bookingId = response.id;
                    // if (paymentUrl && bookingId) {
                    //     window.open(paymentUrl, '_blank');
                    //     startPaymentStatusChecker(bookingId);
                    // } else {
                    //     showPaymentError('VNPAY/ZaloPay');
                    // }
                    if (paymentUrl && bookingId) {
                        // Mở tab ZaloPay cho người dùng xem
                        window.open(paymentUrl, '_blank');

                        // === LOGIC TỰ ĐỘNG GIẢ LẬP ===
                        if (selectedPaymentMethod === 'ONLINE_ZALOPAY') {
                            console.warn(`Simulating ZaloPay callback automatically for booking #${bookingId}...`);
                            // Gửi tín hiệu giả lập đến backend ngay lập tức
                            bookingApi.simulateZaloPaySuccess(bookingId, {
                                success: () => console.log("Simulation signal sent successfully."),
                                error: (err) => console.error("Simulation failed:", err)
                            });
                        }

                        // Bắt đầu polling ngay sau đó
                        startPaymentStatusChecker(bookingId);
                    } else {
                        showPaymentError('VNPAY/ZaloPay');
                    }
                },
                error: (err) => {
                    lib.showNotify({
                        type: 'error',
                        title: 'Đặt vé thất bại',
                        message: err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.'
                    });
                    confirmButton.disabled = false;
                    confirmButton.textContent = 'Xác nhận và Thanh toán';
                }
            });
        });
    }

    function startPaymentStatusChecker(bookingId) {
        // Cập nhật giao diện sang trạng thái "đang chờ"
        bookingConfirmationSection.innerHTML = `
        <div class="booking-success-container" style="grid-column: 1 / -1;">
            <div class="loader"></div>
            <h2>Đang chờ thanh toán...</h2>
            <p>Đơn hàng #${bookingId} của bạn đã được tạo. Vui lòng hoàn tất thanh toán trong tab mới.</p>
            <p>Trang này sẽ tự động cập nhật sau khi bạn thanh toán thành công.</p>
        </div>`;
        const checkInterval = setInterval(() => {
            console.log(`Polling status for booking #${bookingId}...`);
            bookingApi.checkBookingStatus(bookingId, {
                success: (response) => {
                    if (response && response.status === 'PAID') {
                        console.log(`Booking #${bookingId} is PAID! Stopping poller.`);
                        clearInterval(checkInterval); // Dừng vòng lặp

                        // Cập nhật giao diện thành công
                        const basePath = window.getBasePath();
                        // 2. Tạo URL trang chủ chính xác
                        const homeUrl = `${basePath}/index.html`;
                        bookingConfirmationSection.innerHTML = `
                        <div class="booking-success-container" style="grid-column: 1 / -1;">
                            <i class="fas fa-check-circle" style="color: #28a745; font-size: 4rem;"></i>
                            <h2>Thanh toán thành công!</h2>
                            <p>Cảm ơn bạn đã đặt vé cho đơn hàng #${bookingId}.</p>
                            <a href="${homeUrl}" class="btn btn-primary">Quay về trang chủ</a>
                        </div>`;
                    }
                },
                error: (err) => {
                    console.error(`Error polling status for booking #${bookingId}:`, err);
                    // clearInterval(checkInterval);
                }
            });
        }, 3000); // Kiểm tra mỗi 3 giây

        // Dừng sau 10 phút để tránh chạy vô hạn
        setTimeout(() => {
            clearInterval(checkInterval);
        }, 10 * 60 * 1000);
    }

    // Chạy hàm khởi tạo
    initializeBookingPage();
});
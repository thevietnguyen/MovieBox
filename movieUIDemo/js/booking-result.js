// js/booking-result.js
document.addEventListener('DOMContentLoaded', () => {
    const resultContainer = document.getElementById('result-container');
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');

    function renderResult(status, title, message) {
        const icon = status === 'success'
            ? '<i class="fas fa-check-circle" style="color: #28a745;"></i>'
            : '<i class="fas fa-times-circle" style="color: #e74c3c;"></i>';
        resultContainer.innerHTML = `
            ${icon}
            <h2>${title}</h2>
            <p>${message}</p>
            <a href="/" class="btn btn-primary">Quay về trang chủ</a>
        `;
    }

    switch (status) {
        case 'success':
            renderResult('success', 'Thanh toán thành công!', 'Cảm ơn bạn đã đặt vé. Hãy đến quầy và lấy vé dựa trên lịch sử đặt vé.');
            break;
        case 'failed':
            renderResult('error', 'Thanh toán thất bại!', 'Giao dịch đã bị hủy hoặc chữ ký không hợp lệ. Vui lòng thử lại.');
            break;
        case 'error':
            renderResult('error', 'Xác nhận thất bại!', 'Giao dịch có thể đã thành công nhưng hệ thống gặp lỗi khi cập nhật. Vui lòng liên hệ hỗ trợ.');
            break;
        default:
            renderResult('error', 'Giao dịch không hợp lệ', 'Không tìm thấy thông tin giao dịch.');
            break;
    }
});
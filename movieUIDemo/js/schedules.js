// File: js/schedules.js

document.addEventListener('DOMContentLoaded', () => {
    initializeSchedulesPage();
});

// 1. Tách biệt các lệnh gọi API
const schedulesApi = {
    getMoviesForFilter: (callbacks) => {
        lib.get({ url: `${API_BASE_URL}/movies/for-filter`, ...callbacks });
    },
    getCinemasForFilter: (callbacks) => {
        lib.get({ url: `${API_BASE_URL}/cinemas`, ...callbacks });
    },
    getShowtimes: (filters, callbacks) => {
        const params = new URLSearchParams({
            date: filters.date,
            page: 0,
            size: 100
        });
        if (filters.movieId) params.append('movieId', filters.movieId);
        if (filters.cinemaId) params.append('cinemaId', filters.cinemaId);

        lib.get({ url: `${API_BASE_URL}/showtimes?${params.toString()}`, ...callbacks });
    },

    getSeatStatus: (showtimeId, callbacks) => {
        lib.get({ url: `${API_BASE_URL}/seats/showtime/${showtimeId}`, ...callbacks });
    },

    holdSeats: (showtimeId, seatIds, holdToken, callbacks) => {
        lib.post({
            url: `${API_BASE_URL}/showtimes/${showtimeId}/holds`,
            data: JSON.stringify({ showtimeId, seatIds, holdToken }),
            ...callbacks
        });
    },
    releaseSeats: (showtimeId, seatIds, holdToken, callbacks) => {
        lib.delete({
            url: `${API_BASE_URL}/showtimes/${showtimeId}/holds`,
            data: JSON.stringify({ showtimeId, seatIds, holdToken }),
            ...callbacks
        });
    },
    renewHold: (showtimeId, seatIds, holdToken, callbacks) => {
        lib.patch({
            url: `${API_BASE_URL}/showtimes/${showtimeId}/holds/renew`,
            data: JSON.stringify({
                showtimeId: showtimeId,
                seatIds: seatIds,
                holdToken: holdToken
            }),
            ...callbacks
        });
    }
};

let stompClient = null;
let currentHoldToken = null;
let currentSubscription = null;
let selectedSeats = [];
let currentShowtimeId = null;
let currentPrice = 0;

function saveSeatHoldState() {
    if (currentShowtimeId && currentHoldToken) {
        const state = {
            showtimeId: currentShowtimeId,
            holdToken: currentHoldToken,
            selectedSeats: selectedSeats,
            price: currentPrice
        };
        sessionStorage.setItem('seatHoldState', JSON.stringify(state));
    }
}

function clearSeatHoldState() {
    sessionStorage.removeItem('seatHoldState');
}

function initializeWebSocketConnection() {
    if (typeof StompJs === 'undefined' || typeof SockJS === 'undefined') return;
    if (stompClient && stompClient.active) return;

    const socketUrl = WEBSOCKET_URL;
    stompClient = new StompJs.Client({
        webSocketFactory: () => new SockJS(socketUrl),
        debug: () => {},
        onConnect: (frame) => console.log('WebSocket connection established.'),
        onStompError: (frame) => console.error('Broker reported error: ' + frame.headers['message'])
    });
    stompClient.activate();
    window.addEventListener('beforeunload', disconnectWebSocket);
}

function subscribeToShowtimeTopic(showtimeId) {
    if (!stompClient || !stompClient.connected) {
        console.warn("WebSocket is not ready for subscriptions.");
        return;
    }
    if (currentSubscription) {
        currentSubscription.unsubscribe();
    }
    currentSubscription = stompClient.subscribe(`/topic/showtimes/${showtimeId}`, (message) => {
        try {
            const payload = JSON.parse(message.body);
            console.groupCollapsed(
                `%c[WebSocket] Nhận tin nhắn: %c${payload.type}`,
                "color: #999; font-weight: normal;",
                "color: #f39c12; font-weight: bold;"
            );
            console.log(" Ghế bị ảnh hưởng:", payload.seatIds);
            console.log(" Dữ liệu đầy đủ:", payload);
            console.groupEnd();
            const selectedUserSeatIds = new Set(selectedSeats.map(s => s.id));
            if (payload.seatIds && Array.isArray(payload.seatIds)) {
                payload.seatIds.forEach(seatId => {
                    if (selectedUserSeatIds.has(seatId)) return;
                    const seatElement = document.querySelector(`.seat-grid-item[data-seat-id='${seatId}']`);
                    if (seatElement) {
                        let newClass = '';
                        if (['SEAT_HELD', 'SEAT_PENDING'].includes(payload.type)) newClass = 'held';
                        else if (payload.type === 'SEAT_CONFIRMED') newClass = 'booked';
                        else if (payload.type === 'SEAT_RELEASED') newClass = 'available';
                        if (newClass) seatElement.className = `seat-grid-item ${newClass}`;
                    }
                });
            }
        } catch (e) {
            console.error("Error processing WebSocket message:", e);
        }
    });
}

function disconnectWebSocket() {
    if (stompClient) {
        stompClient.deactivate();
        stompClient = null;
    }
}

async function initializeSchedulesPage() {
    initializeDatePicker();
    await populateFilters();
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('movieId');
    const cinemaId = urlParams.get('cinemaId');
    if (movieId) document.getElementById('filter-movie').value = movieId;
    if (cinemaId) document.getElementById('filter-cinema').value = cinemaId;
    fetchAndRenderSchedules();
    setupEventListeners();
    initializeSeatSelectionModal();
    initializeWebSocketConnection();
}

function setupEventListeners() {
    document.querySelector('.date-picker').addEventListener('click', (e) => {
        const target = e.target.closest('.date-item');
        if (target && !target.classList.contains('active')) {
            document.querySelector('.date-picker .active').classList.remove('active');
            target.classList.add('active');
            fetchAndRenderSchedules();
        }
    });
    document.getElementById('filter-movie').addEventListener('change', fetchAndRenderSchedules);
    document.getElementById('filter-cinema').addEventListener('change', fetchAndRenderSchedules);
    document.body.addEventListener('click', e => {
        const target = e.target.closest('.js-select-showtime');
        if (target) {
            e.preventDefault();
            openSeatSelectionModal(target.dataset.showtimeId, target.dataset.movieTitle, parseFloat(target.dataset.price));
        }
    });
}

function initializeDatePicker() {
    const datePicker = document.querySelector('.date-picker');
    if (!datePicker) return;
    datePicker.innerHTML = '';
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const dayOfWeek = i === 0 ? 'Hôm nay' : date.toLocaleDateString('vi-VN', { weekday: 'short' });
        const dateString = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
        const isoDate = date.toISOString().split('T')[0];
        const dateItem = document.createElement('button');
        dateItem.className = 'date-item';
        if (i === 0) dateItem.classList.add('active');
        dateItem.dataset.date = isoDate;
        dateItem.innerHTML = `<span class="day-of-week">${dayOfWeek}</span><span class="date">${dateString}</span>`;
        datePicker.appendChild(dateItem);
    }
}

function populateFilters() {
    const movieFilter = document.getElementById('filter-movie');
    const cinemaFilter = document.getElementById('filter-cinema');
    const moviesPromise = new Promise((resolve, reject) => schedulesApi.getMoviesForFilter({ success: resolve, error: reject }));
    const cinemasPromise = new Promise((resolve, reject) => schedulesApi.getCinemasForFilter({ success: resolve, error: reject }));
    return Promise.all([moviesPromise, cinemasPromise]).then(([movies, cinemas]) => {
        movieFilter.innerHTML = '<option value="">Tất cả phim</option>';
        movies.forEach(movie => movieFilter.innerHTML += `<option value="${movie.id}">${movie.title}</option>`);
        cinemaFilter.innerHTML = '<option value="">Tất cả rạp</option>';
        cinemas.forEach(cinema => cinemaFilter.innerHTML += `<option value="${cinema.id}">${cinema.name}</option>`);
    }).catch(err => console.error("Lỗi khi tải dữ liệu cho bộ lọc:", err));
}

function fetchAndRenderSchedules() {
    const schedulesList = document.querySelector('.schedules-list');
    const activeDate = document.querySelector('.date-picker .date-item.active')?.dataset.date;
    const selectedMovieId = document.getElementById('filter-movie').value;
    const selectedCinemaId = document.getElementById('filter-cinema').value;
    if (!activeDate) return;
    schedulesList.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';
    const filters = { date: activeDate, movieId: selectedMovieId, cinemaId: selectedCinemaId };
    schedulesApi.getShowtimes(filters, {
        success: (pageData) => renderScheduleEntries(pageData.content),
        error: (err) => schedulesList.innerHTML = '<p class="error-message">Không thể tải lịch chiếu. Vui lòng thử lại.</p>'
    });
}

function renderScheduleEntries(showtimes) {
    const schedulesList = document.querySelector('.schedules-list');
    schedulesList.innerHTML = '';
    if (!showtimes || showtimes.length === 0) {
        schedulesList.innerHTML = '<p class="no-showtimes-message">Không có suất chiếu nào phù hợp.</p>';
        return;
    }
    const showtimesByMovie = showtimes.reduce((acc, st) => {
        if (!acc[st.movieId]) acc[st.movieId] = { movieDetails: st, cinemas: {} };
        if (!acc[st.movieId].cinemas[st.cinemaName]) acc[st.movieId].cinemas[st.cinemaName] = [];
        acc[st.movieId].cinemas[st.cinemaName].push(st);
        return acc;
    }, {});
    for (const movieId in showtimesByMovie) {
        const movieData = showtimesByMovie[movieId];
        const movieInfo = movieData.movieDetails;
        let cinemasHtml = '';
        for (const cinemaName in movieData.cinemas) {
            const times = movieData.cinemas[cinemaName]
                .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
                .map(st => `<button class="time-slot js-select-showtime" data-showtime-id="${st.id}" data-movie-title="${st.movieTitle}" data-price="${st.price}">${new Date(st.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</button>`)
                .join('');
            cinemasHtml += `<div class="cinema-showtimes"><h4><i class="fas fa-map-marker-alt"></i> ${cinemaName}</h4><div class="times">${times}</div></div>`;
        }
        const movieEntryHtml = `<div class="schedule-movie-entry"><div class="movie-info-col"><img src="${movieInfo.moviePosterUrl || '../assets/image/logo.png'}" alt="${movieInfo.movieTitle}"><div class="movie-details"><h3>${movieInfo.movieTitle}</h3><p><i class="fas fa-clock"></i> ${movieInfo.movieDuration || 'N/A'} phút</p></div></div><div class="showtimes-col">${cinemasHtml}</div></div>`;
        schedulesList.innerHTML += movieEntryHtml;
    }
}

function initializeSeatSelectionModal() {
    const modal = document.getElementById('seat-selection-modal');
    if (!modal) return;
    modal.querySelector('.seat-grid').addEventListener('click', handleSeatClick);
    modal.querySelector('#confirm-booking-btn').addEventListener('click', handleConfirmSelection);
    modal.querySelector('.close-modal-btn').addEventListener('click', closeSeatSelectionModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeSeatSelectionModal();
    });
}

// function closeSeatSelectionModal() {
//     const modal = document.getElementById('seat-selection-modal');
//     if (selectedSeats.length > 0 && currentHoldToken) {
//         const seatIds = selectedSeats.map(s => s.id);
//         schedulesApi.releaseSeats(currentShowtimeId, seatIds, currentHoldToken, {});
//         clearSeatHoldState();
//     }
//     modal.classList.remove('active');
// }

function closeSeatSelectionModal() {
    const modal = document.getElementById('seat-selection-modal');
    modal.classList.remove('active');
}

function handleSeatClick(e) {
    const seatElement = e.target.closest('.seat-grid-item');
    if (!seatElement || seatElement.classList.contains('booked') || seatElement.classList.contains('held')) return;

    const seatId = parseInt(seatElement.dataset.seatId);
    const seatName = seatElement.dataset.seatName;
    const isSelected = seatElement.classList.contains('selected');

    if (isSelected) {
        // BỎ CHỌN GHẾ
        schedulesApi.releaseSeats(currentShowtimeId, [seatId], currentHoldToken, {
            success: () => {
                seatElement.className = 'seat-grid-item available';
                selectedSeats = selectedSeats.filter(s => s.id !== seatId);
                updateSummary();
                saveSeatHoldState();
            }
        });
    } else if (seatElement.classList.contains('available')) {
        // CHỌN GHẾ MỚI - CHỈ GỬI 1 GHẾ
        schedulesApi.holdSeats(currentShowtimeId, [seatId], currentHoldToken, {
            success: (response) => {
                if (response.holdToken) {
                    currentHoldToken = response.holdToken; // Cập nhật token mới nếu đây là lần đầu
                }
                seatElement.className = 'seat-grid-item selected';
                selectedSeats.push({ id: seatId, name: seatName });
                updateSummary();
                saveSeatHoldState(); // Lưu lại state mới với token và danh sách ghế
            },
            error: (err) => {
                lib.showNotify({ type: 'error', title: 'Lỗi giữ ghế', message: err.message || 'Ghế này vừa có người khác chọn.' });
                // Nếu có lỗi (ví dụ token hết hạn), xóa state cũ và tải lại sơ đồ
                clearSeatHoldState();
                schedulesApi.getSeatStatus(currentShowtimeId, { success: renderSeatGrid });
            }
        });
    }
}

function handleConfirmSelection() {
    if (selectedSeats.length === 0 || !currentHoldToken) return;
    const seatIds = selectedSeats.map(s => s.id);
    schedulesApi.renewHold(currentShowtimeId, seatIds, currentHoldToken, {
        success: () => {
            clearSeatHoldState();
            const bookingInfo = {
                showtimeId: currentShowtimeId,
                seatIds: seatIds,
                seatNames: selectedSeats.map(s => s.name).sort(),
                price: currentPrice,
                total: selectedSeats.length * currentPrice,
                holdToken: currentHoldToken
            };
            sessionStorage.setItem('pendingBooking', JSON.stringify(bookingInfo));
            window.location.href = `booking.html`;
        },
        error: (err) => lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không thể gia hạn giữ ghế, vui lòng thử lại.' })
    });
}

function openSeatSelectionModal(showtimeId, movieTitle, price) {
    const modal = document.getElementById('seat-selection-modal');
    currentShowtimeId = showtimeId;
    currentPrice = price;
    selectedSeats = [];
    currentHoldToken = null;
    const savedStateJSON = sessionStorage.getItem('seatHoldState');
    if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        if (savedState.showtimeId === showtimeId) {
            console.log("Phục hồi đầy đủ trạng thái, BAO GỒM CẢ HOLD TOKEN.");
            currentHoldToken = savedState.holdToken;
            selectedSeats = savedState.selectedSeats || [];
            currentPrice = savedState.price;
        } else {
            clearSeatHoldState();
        }
    }
    updateSummary();
    document.getElementById('seat-modal-title').textContent = `Chọn ghế: ${movieTitle}`;
    modal.classList.add('active');
    modal.querySelector('#seat-map-grid').innerHTML = '<div class="loader-container"><div class="loader"></div></div>';
    schedulesApi.getSeatStatus(showtimeId, {
        success: renderSeatGrid,
        error: err => modal.querySelector('#seat-map-grid').innerHTML = '<p class="error-message">Không thể tải sơ đồ ghế.</p>'
    });
    subscribeToShowtimeTopic(showtimeId);
}

function updateSummary() {
    const selectedSeatsList = document.getElementById('selected-seats-list');
    const totalPriceEl = document.getElementById('total-price');
    const confirmBtn = document.getElementById('confirm-booking-btn');
    if (selectedSeats.length === 0) {
        selectedSeatsList.textContent = 'Chưa chọn ghế nào';
        confirmBtn.disabled = true;
    } else {
        selectedSeatsList.textContent = selectedSeats.map(seat => seat.name).sort().join(', ');
        confirmBtn.disabled = false;
    }
    totalPriceEl.textContent = `${(selectedSeats.length * currentPrice).toLocaleString('vi-VN')} VNĐ`;
}

function renderSeatGrid(seats) {
    const seatGrid = document.getElementById('seat-map-grid');
    seatGrid.innerHTML = '';
    if (!seats || seats.length === 0) {
        seatGrid.innerHTML = '<p class="no-showtimes-message">Sơ đồ ghế cho phòng này chưa được thiết lập.</p>';
        return;
    }
    const selectedSeatIds = new Set(selectedSeats.map(s => s.id));
    const seatsByRow = seats.reduce((acc, seat) => {
        (acc[seat.rowLabel] = acc[seat.rowLabel] || []).push(seat);
        return acc;
    }, {});
    const rowLabels = Object.keys(seatsByRow).sort((a, b) => a.localeCompare(b));
    rowLabels.forEach(rowLabel => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-row';
        rowDiv.innerHTML = `<div class="seat-row-label">${rowLabel}</div>`;
        seatsByRow[rowLabel].sort((a, b) => a.seatNumber - b.seatNumber).forEach(seat => {
            const seatDiv = document.createElement('div');
            let seatClass = '';
            switch (seat.status) {
                case 'BOOKED':
                    seatClass = 'booked';
                    break;
                case 'HELD':
                    seatClass = 'held';
                    break;
                case 'AVAILABLE':
                default:
                    seatClass = selectedSeatIds.has(seat.seatId) ? 'selected' : 'available';
                    break;
            }
            seatDiv.className = `seat-grid-item ${seatClass}`;
            seatDiv.dataset.seatId = seat.seatId;
            seatDiv.dataset.seatName = `${seat.rowLabel}${seat.seatNumber}`;
            seatDiv.textContent = seat.seatNumber;
            rowDiv.appendChild(seatDiv);
        });
        seatGrid.appendChild(rowDiv);
    });
}
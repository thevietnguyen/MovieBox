(function checkAdminAuth() {
    try {
        const token = localStorage.getItem('adminJwtToken');
        const userDataString = localStorage.getItem('adminUserData');

        if (!token || !userDataString) {
            window.location.href = '../admin/login.html';
            return;
        }

        const userData = JSON.parse(userDataString);
        if (userData.role !== 'ADMIN' && userData.role !== 'STAFF') {
            window.location.href = '../admin/login.html';
            return;
        }
    } catch (e) {
        window.location.href = '../admin/login.html';
    }
})();


const adminApi = {
    getDashboardStats: (callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/dashboard/statistics`, ...callbacks });
    },

    getRecentShowtimes: (callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/dashboard/recent-showtimes`, ...callbacks });
    },
    getUsers: (callbacks = {}, query = "") => {
        let url = `${API_BASE_URL}/admin/users?page=${callbacks.page || 0}&size=${callbacks.size || 10}`;
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },

    updateUserRole: (userId, newRole, callbacks = {}) => {
        lib.put({
            url: `${API_BASE_URL}/admin/users/${userId}/role`,
            data: JSON.stringify({ role: newRole }),
            ...callbacks
        });
    },

    deleteUser: (userId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/users/${userId}`, ...callbacks });
    },


    getMovies: (callbacks = {}, query = "") => {
        let url = `${API_BASE_URL}/admin/movies?page=${callbacks.page || 0}&size=${callbacks.size || 10}`;
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },

    addMovie: (movieData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/movies/create`, data: JSON.stringify(movieData), ...callbacks });
    },

    updateMovie: (movieId, movieData, callbacks = {}) => {
        lib.put({ url: `${API_BASE_URL}/admin/movies/${movieId}/update-movies`, data: JSON.stringify(movieData), ...callbacks });
    },

    deleteMovie: (movieId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/movies/${movieId}/delete-movies`, ...callbacks });
    },

    getNews: (callbacks = {}, query = "") => {
        let url = `${API_BASE_URL}/admin/news?page=${callbacks.page || 0}&size=${callbacks.size || 10}`;
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },

    addNews: (newsData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/news/create`, data: JSON.stringify(newsData), ...callbacks });
    },

    updateNews: (newsId, newsData, callbacks = {}) => {
        lib.put({ url: `${API_BASE_URL}/admin/news/${newsId}/update`, data: JSON.stringify(newsData), ...callbacks });
    },

    deleteNews: (newsId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/news/${newsId}/delete`, ...callbacks });
    },


    getCinemas: (callbacks = {}, query = "") => {
        let url = `${API_BASE_URL}/admin/cinemas?page=${callbacks.page || 0}&size=${callbacks.size || 10}`;
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },

    getCinemaById: (cinemaId, callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/cinemas/${cinemaId}`, ...callbacks });
    },

    addCinema: (cinemaData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/cinemas/create`, data: JSON.stringify(cinemaData), ...callbacks });
    },

    updateCinema: (cinemaId, cinemaData, callbacks = {}) => {
        lib.put({ url: `${API_BASE_URL}/admin/cinemas/${cinemaId}/update`, data: JSON.stringify(cinemaData), ...callbacks });
    },

    deleteCinema: (cinemaId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/cinemas/${cinemaId}/delete`, ...callbacks });
    },

    getCinemasWithRooms: (callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/cinemas/with-rooms`, ...callbacks });
    },
    getShowtimes: (callbacks = {}, query = "", viewMode = "UPCOMING") => { // Thêm viewMode
        let url = `${API_BASE_URL}/admin/showtimes?page=${callbacks.page || 0}&size=${callbacks.size || 10}&viewMode=${viewMode}`; // Thêm viewMode vào URL
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },
    createShowtime: (showtimeData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/showtimes/create`, data: JSON.stringify(showtimeData), ...callbacks });
    },
    deleteShowtime: (showtimeId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/showtimes/${showtimeId}/delete`, ...callbacks });
    },

    getShowtimeById: (showtimeId, callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/showtimes/${showtimeId}`, ...callbacks });
    },

    updateShowtime: (showtimeId, showtimeData, callbacks = {}) => {
        lib.put({ url: `${API_BASE_URL}/admin/showtimes/${showtimeId}/update`, data: JSON.stringify(showtimeData), ...callbacks });
    },

    createRoom: (cinemaId, roomData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/cinemas/${cinemaId}/rooms`, data: JSON.stringify(roomData), ...callbacks });
    },
    updateRoom: (roomId, roomData, callbacks = {}) => {
        lib.put({ url: `${API_BASE_URL}/admin/rooms/${roomId}`, data: JSON.stringify(roomData), ...callbacks });
    },
    deleteRoom: (roomId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/rooms/${roomId}`, ...callbacks });
    },

    getSeatsByRoom: (roomId, callbacks = {}) => {
        lib.get({ url: `${API_BASE_URL}/admin/seats/room/${roomId}`, ...callbacks });
    },
    createSeat: (seatData, callbacks = {}) => {
        lib.post({ url: `${API_BASE_URL}/admin/seats/create`, data: JSON.stringify(seatData), ...callbacks });
    },
    deleteSeat: (seatId, callbacks = {}) => {
        lib.delete({ url: `${API_BASE_URL}/admin/seats/${seatId}/delete`, ...callbacks });
    },

    getBookings: (callbacks = {}, query = "") => {
        let url = `${API_BASE_URL}/admin/bookings?page=${callbacks.page || 0}&size=${callbacks.size || 10}`;
        if (query) {
            url += `&query=${encodeURIComponent(query)}`;
        }
        lib.get({ url, ...callbacks });
    },
    confirmBookingPayment: (bookingId, callbacks) => {
        lib.post({
            url: `${API_BASE_URL}/admin/bookings/${bookingId}/confirm-payment`,
            ...callbacks
        });
    },
    getShowtimesForBooking: (filters, callbacks = {}) => {
        const params = new URLSearchParams({
            date: filters.date,
            page: 0,
            size: 100
        });
        if (filters.movieId) params.append('movieId', filters.movieId);
        if (filters.cinemaId) params.append('cinemaId', filters.cinemaId);
        lib.get({
            url: `${API_BASE_URL}/showtimes?${params.toString()}`,
            ...callbacks
        });
    },

    getSeatStatus: (showtimeId, callbacks = {}) => {
        lib.get({
            url: `${API_BASE_URL}/seats/showtime/${showtimeId}`,
            ...callbacks
        });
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

    createCounterBooking: (bookingData, callbacks = {}) => {
        lib.post({
            url: `${API_BASE_URL}/admin/bookings/create-at-counter`,
            data: JSON.stringify(bookingData),
            ...callbacks
        });
    },


};

let cinemasData = [];
let moviesData = [];

const fetchFunctionsByTab = {
    'manage-users': fetchAndRenderUsers,
    'manage-movies': fetchAndRenderMovies,
    'manage-news': fetchAndRenderNews,
    'manage-cinemas': fetchAndRenderCinemas,
    'manage-schedules': fetchAndRenderShowtimes
};

document.addEventListener("DOMContentLoaded", function () {
    initializeAdminSession();
    setupNavigation();
    setupPaginationContainers();
    // setupModals();
    fetchAndRenderDashboardStats();
    fetchAndRenderRecentShowtimes();
    setupPopupBehaviors();
    fetchAndRenderUsers();
    fetchAndRenderMovies();
    fetchAndRenderNews();
    // fetchAndRenderMovies();
    // fetchAndRenderNews();
    fetchAndRenderCinemas();
    fetchAndRenderShowtimes();
    fetchAndRenderBookings()
    initializeCounterBooking();

    setupTrailerViewer();
    setupGlobalSearch();
    initializeQuillEditor();
    setupDocxImport();
    setupScheduleManagement();

    const posterFileInput = document.querySelector('#movie-form-popup input[name="posterFile"]');
    if (posterFileInput) {
        posterFileInput.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;

            const posterUrlInput = document.querySelector('#movie-form-popup input[name="posterUrl"]');
            const posterPreview = document.getElementById('poster-preview');
            posterPreview.style.display = 'block';
            posterPreview.src = 'https://i.gifer.com/ZZ5H.gif';

            uploadFile(file, {
                success: (response) => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: 'Tải ảnh lên thành công!' });
                    posterUrlInput.value = response.url;
                    posterPreview.src = response.url;
                },
                error: (err) => {
                    lib.showNotify({ type: 'error', title: 'Tải ảnh thất bại', message: err.error || 'Có lỗi xảy ra.' });
                    posterPreview.style.display = 'none';
                }
            });
        });
    }

    const thumbnailFileInput = document.querySelector('#news-form-popup input[name="thumbnailFile"]');
    if (thumbnailFileInput) {
        thumbnailFileInput.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;
            const form = this.closest('form');
            const hiddenInput = form.querySelector('input[name="thumbnail"]');
            const previewImg = form.querySelector('.thumbnail-preview');
            previewImg.style.display = 'block';
            previewImg.src = 'https://i.gifer.com/ZZ5H.gif';
            uploadFile(file, {
                success: (response) => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: 'Tải ảnh lên thành công!' });
                    hiddenInput.value = response.url;
                    previewImg.src = response.url;
                },
                error: (err) => {
                    lib.showNotify({ type: 'error', title: 'Lỗi Upload', message: err.error || 'Tải ảnh thất bại.' });
                    previewImg.style.display = 'none';
                }
            });
        });
    }
    const scheduleViewFilter = document.getElementById('schedule-view-filter');
    if (scheduleViewFilter) {
        scheduleViewFilter.addEventListener('change', () => {
            // Khi bộ lọc thay đổi, gọi lại hàm fetch với trang đầu tiên
            fetchAndRenderShowtimes();
        });
    }

});

function localISODate() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function initializeAdminSession() {
    const userInfoSpan = document.querySelector(".user-info span");
    if (!userInfoSpan) return;
    try {
        const userDataString = localStorage.getItem("adminUserData"); // <-- SỬA Ở ĐÂY
        if (userDataString) {
            const userData = JSON.parse(userDataString);
            if (userData?.fullname && (userData.role?.includes("ADMIN") || userData.role?.includes("STAFF"))) {
                userInfoSpan.textContent = `Chào, ${userData.fullname}!`;
                if (userData.role === 'STAFF') {
                    document.body.classList.add('role-staff');
                } else if (userData.role === 'ADMIN') {
                    document.body.classList.add('role-admin');
                }
            }
        }
    } catch (error) {
        console.error("Lỗi khi xử lý thông tin người dùng:", error);
    }
}

function fetchAndRenderDashboardStats() {
    const statsContainer = document.getElementById('dashboard');
    if (!statsContainer) return;

    // Lấy tất cả các phần tử <p> có data-stat và hiển thị loader
    const statElements = {
        ticketsSoldToday: statsContainer.querySelector('[data-stat="ticketsSoldToday"]'),
        revenueToday: statsContainer.querySelector('[data-stat="revenueToday"]'),
        newUsersToday: statsContainer.querySelector('[data-stat="newUsersToday"]'),
        nowShowingMovies: statsContainer.querySelector('[data-stat="nowShowingMovies"]')
    };

    Object.values(statElements).forEach(el => el.textContent = '...');

    adminApi.getDashboardStats({
        success: (stats) => {
            // Định dạng và hiển thị số liệu
            statElements.ticketsSoldToday.textContent = (stats.ticketsSoldToday || 0).toLocaleString('vi-VN');

            statElements.revenueToday.textContent = new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
            }).format(stats.revenueToday || 0);

            statElements.newUsersToday.textContent = (stats.newUsersToday || 0).toLocaleString('vi-VN');
            statElements.nowShowingMovies.textContent = (stats.nowShowingMovies || 0).toLocaleString('vi-VN');
        },
        error: (err) => {
            console.error("Lỗi khi tải dữ liệu dashboard:", err);
            Object.values(statElements).forEach(el => el.textContent = 'Lỗi');
        }
    });
}

function fetchAndRenderRecentShowtimes() {
    const tbody = document.getElementById('recent-showtimes-tbody');
    if (!tbody) return;

    // Hiển thị trạng thái đang tải
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Đang tải...</td></tr>`;

    adminApi.getRecentShowtimes({
        success: (showtimes) => {
            tbody.innerHTML = ''; // Xóa trạng thái đang tải
            if (!showtimes || showtimes.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Không có suất chiếu nào sắp tới.</td></tr>`;
                return;
            }

            showtimes.forEach(st => {
                const row = document.createElement('tr');

                // Định dạng thời gian
                const formattedTime = new Date(st.startTime).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit'
                });

                row.innerHTML = `
                    <td>${st.movieTitle}</td>
                    <td>${st.cinemaName}</td>
                    <td>${formattedTime}</td>
                    <td>${st.ticketsSold} / ${st.roomCapacity}</td>
                `;
                tbody.appendChild(row);
            });
        },
        error: (err) => {
            console.error("Lỗi khi tải suất chiếu gần đây:", err);
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:red;">Không thể tải dữ liệu.</td></tr>`;
        }
    });
}

function setupNavigation() {
    const navLinks = document.querySelectorAll(".sidebar-nav .nav-link");
    const mainHeaderTitle = document.querySelector(".main-header h2");
    const searchBar = document.querySelector('#global-search-input');
    const placeholderMap = {
        'manage-users': 'Tìm theo tên hoặc email người dùng...',
        'manage-movies': 'Tìm theo tên phim...',
        'manage-news': 'Tìm theo tiêu đề bài viết...',
        'manage-cinemas': 'Tìm theo tên rạp...',
        'manage-schedules': 'Tìm theo tên phim hoặc tên rạp...',
        'manage-bookings': 'Tìm kiếm theo email hoặc tên phim',
        'default': 'Tìm kiếm...'
    };

    function showTab(targetId) {
        const idToShow = targetId || "dashboard";
        document.querySelectorAll(".content-section").forEach(s => s.classList.remove("active"));
        navLinks.forEach(link => link.classList.remove("active"));

        const sectionToShow = document.getElementById(idToShow);
        const linkToActivate = document.querySelector(`.sidebar-nav .nav-link[href="#${idToShow}"]`);

        if (sectionToShow && linkToActivate) {
            sectionToShow.classList.add("active");
            linkToActivate.classList.add("active");
            if (mainHeaderTitle) {
                mainHeaderTitle.textContent = linkToActivate.querySelector("span").textContent;
            }
            if (searchBar) {

                if (placeholderMap[idToShow]) {
                    searchBar.style.display = 'block';
                    searchBar.placeholder = placeholderMap[idToShow];
                    searchBar.value = '';
                } else {
                    searchBar.style.display = 'none';
                }
            }
        }
    }

    navLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            e.preventDefault();
            const targetId = this.getAttribute("href").substring(1);
            window.location.hash = targetId;
        });
    });

    window.addEventListener("hashchange", () => {
        const targetId = window.location.hash.substring(1);
        showTab(targetId);
    });

    const initialHash = window.location.hash.substring(1);
    showTab(initialHash);
}

// function setupModals() {
//     const openModalButtons = document.querySelectorAll(".js-open-popup");
//     const closeModalButtons = document.querySelectorAll(".close-modal-btn");
//     const overlays = document.querySelectorAll(".modal-overlay");

//     const closeAllPopups = () => overlays.forEach(overlay => overlay.classList.remove("active"));

//     closeModalButtons.forEach(btn => btn.addEventListener("click", closeAllPopups));
//     overlays.forEach(overlay => overlay.addEventListener("click", e => { if (e.target === overlay) closeAllPopups(); }));
//     document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllPopups(); });

//     openModalButtons.forEach(button => {
//         button.addEventListener("click", () => handlePopupOpen(button));
//     });    
// }

function setupPopupBehaviors() {
    const overlays = document.querySelectorAll(".modal-overlay");
    const closeAllPopups = () => overlays.forEach(o => o.classList.remove("active"));
    document.body.addEventListener('click', function (event) {
        const openBtn = event.target.closest('.js-open-popup');
        if (openBtn) {
            handlePopupOpen(openBtn);
            return;
        }
        const closeBtn = event.target.closest('.close-modal-btn');
        if (closeBtn) {
            closeAllPopups();
            return;
        }
        const saveMovieBtn = event.target.closest('#movie-form-popup .btn-primary');
        if (saveMovieBtn) {
            const popup = document.getElementById('movie-form-popup');
            const form = popup.querySelector('form');
            const movieId = popup.dataset.id;
            const mode = popup.dataset.mode;
            let rd = (form.elements['releaseDate']?.value || '').trim();
            if (!rd) rd = localISODate();

            const movieData = {
                title: form.elements['title'].value,
                description: form.elements['description'].value,
                durationInMinutes: parseInt(form.elements['duration'].value, 10),
                genres: form.elements['genres'].value,
                posterUrl: form.elements['posterUrl'].value,
                trailerUrl: form.elements['trailerUrl'].value,
                // releaseDate: (form.elements['releaseDate']?.value || '').trim(),
                releaseDate: rd,
                status: form.elements['status'].value.toUpperCase().replace('-', '_')
            };

            const callback = {
                success: () => {
                    lib.showNotify({ type: 'success', title: 'Thành Công', message: `Đã ${mode === 'add' ? 'thêm' : 'cập nhật'} phim thành công!` });
                    closeAllPopups();
                    fetchAndRenderMovies();
                },
                error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
            };

            if (mode === 'add') {
                adminApi.addMovie(movieData, callback);
            } else {
                adminApi.updateMovie(movieId, movieData, callback);
            }
            return;
        }


        const updateUserBtn = event.target.closest('#user-form-popup .btn-primary');
        if (updateUserBtn) {
            const popup = document.getElementById('user-form-popup');
            const userId = popup.dataset.id;
            const newRole = popup.querySelector('select[name="role"]').value;

            adminApi.updateUserRole(userId, newRole, {
                success: (user) => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: `Đã cập nhật vai trò cho ${user.fullName}.` });
                    closeAllPopups();
                    fetchAndRenderUsers();
                },
                error: (err) => lib.showNotify({ type: 'error', title: 'Lỗi', message: err.message || 'Không thể cập nhật vai trò.' })
            });
            return;
        }

        const deleteConfirmBtn = event.target.closest('#delete-confirm-popup .btn-danger');
        if (deleteConfirmBtn) {
            const popup = document.getElementById('delete-confirm-popup');
            const itemId = popup.dataset.id;
            const itemType = popup.dataset.itemType;

            if (itemType === 'movie') {
                adminApi.deleteMovie(itemId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa phim.' });
                        closeAllPopups();
                        fetchAndRenderMovies();
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
                });
            } else if (itemType === 'user') {
                adminApi.deleteUser(itemId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa người dùng.' });
                        closeAllPopups();
                        fetchAndRenderUsers();
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
                });
            } else if (itemType === 'news') {
                adminApi.deleteNews(itemId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa bài viết.' });
                        closeAllPopups();
                        fetchAndRenderNews();
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
                });
            } else if (itemType === 'cinema') {
                adminApi.deleteCinema(itemId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa rạp phim.' });
                        closeAllPopups();
                        fetchAndRenderCinemas();
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
                });
            } else if (itemType === 'showtime') {
                adminApi.deleteShowtime(itemId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa suất chiếu.' });
                        closeAllPopups();
                        fetchAndRenderShowtimes();
                    },
                    error: (err) => {
                        lib.showNotify({
                            type: 'error',
                            title: 'Không Thể Xóa',
                            message: err.message || 'Thao tác thất bại.'
                        });
                        closeAllPopups();
                    }
                });
            }
            return;
        }

        const saveNewsBtn = event.target.closest('#news-form-popup .btn-primary');
        if (saveNewsBtn) {
            const popup = document.getElementById('news-form-popup');
            const form = popup.querySelector('form');
            const newsId = popup.dataset.id;
            const mode = popup.dataset.mode;

            const newsData = {
                title: form.elements['title'].value,
                category: form.elements['category'].value,
                status: form.elements['status'].value,
                content: quillEditor.root.innerHTML,
                thumbnail: form.elements['thumbnail'].value
            };

            const callback = {
                success: () => {
                    lib.showNotify({ type: 'success', title: 'Thành Công', message: `Đã ${mode === 'add' ? 'thêm' : 'cập nhật'} bài viết thành công!` });
                    closeAllPopups();
                    fetchAndRenderNews();
                },
                error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi: ${err.message}` })
            };

            if (mode === 'add') {
                adminApi.addNews(newsData, callback);
            } else {
                adminApi.updateNews(newsId, newsData, callback);
            }
            return;
        }

        const saveCinemaBtn = event.target.closest('#cinema-form-popup .btn-primary');
        if (saveCinemaBtn) {
            const popup = document.getElementById('cinema-form-popup');
            const form = popup.querySelector('form');
            const cinemaId = popup.dataset.id;
            const mode = popup.dataset.mode;

            // BƯỚC 1: Lưu thông tin cơ bản của rạp
            const cinemaData = {
                name: form.elements['name'].value,
                address: form.elements['address'].value,
                city: form.elements['city'].value
            };

            // Callback này sẽ được gọi sau khi rạp đã được lưu thành công
            const handleRooms = (savedCinemaId) => {
                const roomRows = form.querySelectorAll('.room-input-row');
                const roomPromises = [];

                roomRows.forEach(row => {
                    const roomId = row.dataset.roomId;
                    const roomData = {
                        name: row.querySelector('input[name="roomName"]').value,
                        capacity: parseInt(row.querySelector('input[name="roomCapacity"]').value, 10),
                        screenType: row.querySelector('select[name="roomScreenType"]').value,
                        isActive: row.querySelector('select[name="roomIsActive"]').value === 'true'
                    };

                    if (roomId) { // Đây là phòng cần cập nhật
                        roomPromises.push(new Promise((resolve, reject) => {
                            adminApi.updateRoom(roomId, roomData, { success: resolve, error: reject });
                        }));
                    } else { // Đây là phòng mới cần tạo
                        roomPromises.push(new Promise((resolve, reject) => {
                            adminApi.createRoom(savedCinemaId, roomData, { success: resolve, error: reject });
                        }));
                    }
                });

                // Chờ tất cả các API phòng hoàn tất
                Promise.all(roomPromises).then(() => {
                    lib.showNotify({ type: 'success', title: 'Thành Công', message: `Đã ${mode === 'add' ? 'thêm' : 'cập nhật'} rạp phim và các phòng!` });
                    closeAllPopups();
                    fetchAndRenderCinemas();
                }).catch(err => {
                    lib.showNotify({ type: 'error', title: 'Lỗi phòng', message: `Lỗi khi lưu phòng: ${err.message}` });
                });
            };

            if (mode === 'add') {
                adminApi.addCinema(cinemaData, {
                    success: (savedCinema) => handleRooms(savedCinema.id),
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi khi tạo rạp: ${err.message}` })
                });
            } else {
                adminApi.updateCinema(cinemaId, cinemaData, {
                    success: () => handleRooms(cinemaId),
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: `Lỗi khi cập nhật rạp: ${err.message}` })
                });
            }
            return;
        }

        // --- Logic cho nút "Thêm phòng" ---
        const addRoomBtn = event.target.closest('#add-room-btn');
        if (addRoomBtn) {
            const container = document.getElementById('room-management-container');
            container.insertAdjacentHTML('beforeend', createRoomInputRow());
            return;
        }

        // --- Logic cho nút "Xóa phòng" ---
        const deleteRoomBtn = event.target.closest('.delete-room-btn');
        if (deleteRoomBtn) {
            const roomRow = deleteRoomBtn.closest('.room-input-row');
            const roomId = roomRow.dataset.roomId;

            if (!roomId) { // Phòng mới, chưa lưu -> chỉ xóa khỏi UI
                roomRow.remove();
                return;
            }

            if (confirm(`Bạn có chắc muốn xóa phòng này? Nếu phòng có lịch chiếu, hành động sẽ thất bại.`)) {
                adminApi.deleteRoom(roomId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành Công', message: 'Đã xóa phòng.' });
                        roomRow.remove();
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Thất Bại', message: err.message || 'Không thể xóa phòng.' })
                });
            }
            return;
        }

        const seatEditor = event.target.closest('.seat-editor');
        if (seatEditor) {
            if (seatEditor.classList.contains('exists')) {
                seatEditor.classList.remove('exists');
                seatEditor.classList.add('to-delete');
            } else if (seatEditor.classList.contains('to-delete')) {
                seatEditor.classList.remove('to-delete');
                seatEditor.classList.add('exists');
            } else if (seatEditor.classList.contains('empty')) {
                seatEditor.classList.remove('empty');
                seatEditor.classList.add('to-add');
            } else if (seatEditor.classList.contains('to-add')) {
                seatEditor.classList.remove('to-add');
                seatEditor.classList.add('empty');
            }
            return;
        }

        const saveSeatMapBtn = event.target.closest('#save-seat-map-btn');
        if (saveSeatMapBtn) {
            const roomId = saveSeatMapBtn.dataset.roomId;
            const seatsToAdd = document.querySelectorAll('.seat-editor.to-add');
            const seatsToDelete = document.querySelectorAll('.seat-editor.to-delete');

            const addPromises = Array.from(seatsToAdd).map(seatEl => {
                const seatData = {
                    roomId: roomId,
                    rowLabel: seatEl.dataset.row,
                    seatNumber: parseInt(seatEl.dataset.number),
                    type: 'NORMAL' // Hoặc lấy từ một input khác
                };
                return new Promise((resolve, reject) => adminApi.createSeat(seatData, { success: resolve, error: reject }));
            });

            const deletePromises = Array.from(seatsToDelete).map(seatEl => {
                const seatId = seatEl.dataset.seatId;
                return new Promise((resolve, reject) => adminApi.deleteSeat(seatId, { success: resolve, error: reject }));
            });

            Promise.all([...addPromises, ...deletePromises])
                .then(() => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: 'Đã cập nhật sơ đồ ghế!' });
                    closeAllPopups();
                })
                .catch(err => {
                    lib.showNotify({ type: 'error', title: 'Lỗi', message: `Lỗi khi cập nhật ghế: ${err.message}` });
                });
            return;
        }

        const logoutBtn = event.target.closest('#logout-confirm-popup a.btn-danger');
        if (logoutBtn) {
            event.preventDefault();
            localStorage.removeItem('adminJwtToken'); 
            localStorage.removeItem('adminUserData');
            window.location.href = 'login.html';
            return;
        }

        const confirmPaymentBtn = event.target.closest('.js-confirm-payment');
        if (confirmPaymentBtn) {
            const bookingId = confirmPaymentBtn.dataset.bookingId;
            if (confirm(`Bạn có chắc muốn xác nhận thanh toán cho đơn hàng #${bookingId}?`)) {

                confirmPaymentBtn.textContent = 'Đang xử lý...';
                confirmPaymentBtn.disabled = true;

                adminApi.confirmBookingPayment(bookingId, {
                    success: () => {
                        lib.showNotify({ type: 'success', title: 'Thành công', message: `Đã xác nhận thanh toán cho đơn hàng #${bookingId}.` });
                        fetchAndRenderBookings();
                    },
                    error: (err) => {
                        lib.showNotify({ type: 'error', title: 'Thất bại', message: err.message || 'Không thể xác nhận đơn hàng.' });
                        confirmPaymentBtn.textContent = 'Xác nhận';
                        confirmPaymentBtn.disabled = false;
                    }
                });
            }
            return; // Dừng lại để không xử lý các sự kiện click khác
        }

    });
    overlays.forEach(overlay => overlay.addEventListener("click", e => {
        if (e.target === overlay) {
            closeAllPopups();
        }
    }));
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            closeAllPopups();
        }
    });
}



function handlePopupOpen(button) {
    const targetPopupId = button.dataset.popupTarget;
    const targetPopup = document.querySelector(targetPopupId);
    if (!targetPopup) return;

    const form = targetPopup.querySelector("form");
    const titleElement = targetPopup.querySelector(".modal-title");
    const data = button.dataset;

    if (form) form.reset();
    targetPopup.dataset.id = data.id || '';

    switch (targetPopupId) {
        case "#movie-form-popup":
            const posterFileInput = form.querySelector('input[name="posterFile"]');
            const posterUrlInput = form.elements['posterUrl'];
            const posterPreview = document.getElementById('poster-preview');

            if (button.classList.contains("js-add-button")) {
                titleElement.textContent = "Thêm Phim Mới";
                targetPopup.dataset.mode = "add";
                if (posterPreview) posterPreview.style.display = 'none';
                if (posterUrlInput) posterUrlInput.value = '';
                if (posterFileInput) posterFileInput.value = '';
            } else if (button.classList.contains("js-edit-button")) {
                titleElement.textContent = `Sửa Phim: ${data.title}`;
                targetPopup.dataset.mode = "edit";

                const movieId = parseInt(data.id);
                const movieData = currentMovieList.find(m => m.id === movieId);
                if (!movieData) {
                    lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không tìm thấy dữ liệu phim.' });
                    return;
                }

                form.elements["title"].value = movieData.title || "";
                form.elements["genres"].value = movieData.genres || "";
                form.elements["duration"].value = movieData.durationInMinutes || "";
                form.elements["description"].value = movieData.description || "";
                form.elements["trailerUrl"].value = movieData.trailerUrl || "";
                form.elements["status"].value = (movieData.status || "NOW_SHOWING").toLowerCase().replace('_', '-');
                if (form.elements["releaseDate"]) {
                    form.elements["releaseDate"].value = movieData.releaseDate || "";
                }

                const currentPosterUrl = movieData.posterUrl || '';
                if (posterUrlInput) posterUrlInput.value = currentPosterUrl;
                if (posterPreview) {
                    posterPreview.src = currentPosterUrl;
                    posterPreview.style.display = currentPosterUrl ? 'block' : 'none';
                }
                if (posterFileInput) posterFileInput.value = '';
            }
            break;

        case "#user-form-popup":
            titleElement.textContent = `Sửa vai trò: ${data.name}`;
            const userId = parseInt(data.id);
            const userData = currentUserList.find(u => u.id === userId);
            if (!userData) {
                lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không tìm thấy dữ liệu người dùng.' });
                return;
            }

            form.elements["name"].value = userData.fullname || userData.fullName || "";
            form.elements["email"].value = userData.email || "";
            form.elements["role"].value = (userData.role || "USER").toLowerCase();
            break;

        case "#delete-confirm-popup":
            const confirmText = targetPopup.querySelector("p");
            if (confirmText)
                confirmText.innerHTML = `Bạn có chắc chắn muốn xóa <strong>${data.itemName || "mục này"}</strong>?<br>Hành động này không thể hoàn tác.`;
            targetPopup.dataset.id = data.id;
            targetPopup.dataset.itemType = data.itemType;
            break;

        case "#cinema-form-popup":
            const roomContainer = targetPopup.querySelector('#room-management-container');
            roomContainer.innerHTML = '';

            if (button.classList.contains("js-add-button")) {
                titleElement.textContent = "Thêm Rạp Mới";
                targetPopup.dataset.mode = "add";
                roomContainer.innerHTML = createRoomInputRow();
            } else if (button.classList.contains("js-edit-button")) {
                titleElement.textContent = `Sửa thông tin Rạp: ${data.name}`;
                targetPopup.dataset.mode = "edit";

                form.elements["name"].value = data.name || "";
                form.elements["address"].value = data.address || "";
                form.elements["city"].value = data.city || "";
                const cinemaId = data.id;
                adminApi.getCinemaById(cinemaId, {
                    success: (cinema) => {
                        if (cinema.rooms && cinema.rooms.length > 0) {
                            cinema.rooms.forEach(room => {
                                roomContainer.insertAdjacentHTML('beforeend', createRoomInputRow(room));
                            });
                        } else {
                            roomContainer.innerHTML = createRoomInputRow();
                        }
                    },
                    error: (err) => lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không thể tải chi tiết rạp.' })
                });
            }
            break;

        case "#news-form-popup":
            // const form = targetPopup.querySelector('form');
            const hiddenInput = form.querySelector('input[name="thumbnail"]');
            const previewImg = form.querySelector('.thumbnail-preview');
            const fileInput = form.querySelector('input[name="thumbnailFile"]');

            if (button.classList.contains("js-add-button")) {
                titleElement.textContent = "Viết Bài Mới";
                targetPopup.dataset.mode = "add";
                if (hiddenInput) hiddenInput.value = '';
                if (previewImg) {
                    previewImg.src = '';
                    previewImg.style.display = 'none';
                }
                if (fileInput) fileInput.value = '';
                if (quillEditor) quillEditor.setText('');

            } else if (button.classList.contains("js-edit-button")) {
                titleElement.textContent = `Sửa Bài Viết: ${data.title}`;
                targetPopup.dataset.mode = "edit";
                const newsId = parseInt(data.id);
                const newsData = currentNewsList.find(news => news.id === newsId);

                if (!newsData) {
                    lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không tìm thấy dữ liệu bài viết.' });
                    return;
                }
                form.elements["title"].value = newsData.title || "";
                form.elements["category"].value = newsData.category || "review";
                form.elements["status"].value = newsData.status || "draft";

                if (quillEditor) {
                    quillEditor.clipboard.dangerouslyPasteHTML(0, newsData.content || '');
                }

                const currentThumbnailUrl = newsData.thumbnail || '';
                if (hiddenInput) hiddenInput.value = currentThumbnailUrl;
                if (previewImg) {
                    if (currentThumbnailUrl) {
                        previewImg.src = currentThumbnailUrl;
                        previewImg.style.display = 'block';
                    } else {
                        previewImg.style.display = 'none';
                    }
                }
                if (fileInput) fileInput.value = '';
            }
            break;

        case "#schedule-form-popup":
            const popupForm = document.getElementById('popup-schedule-form');
            const cinemaSelect = document.getElementById('popup-schedule-cinema-select');
            const roomSelect = document.getElementById('popup-schedule-room-select');
            const movieSelect = document.getElementById('popup-schedule-movie-select');

            popupForm.reset();
            popupForm.querySelectorAll('select, input').forEach(el => {
                el.disabled = false;
                el.classList.remove('readonly-select');
            });

            if (button.classList.contains("js-add-button")) {
                titleElement.textContent = "Thêm Lịch Chiếu Mới";
                targetPopup.dataset.mode = "add";

                cinemaSelect.innerHTML = '<option value="">-- Vui lòng chọn rạp --</option>';
                cinemasData.forEach(cinema => cinemaSelect.innerHTML += `<option value="${cinema.id}">${cinema.name}</option>`);

                movieSelect.innerHTML = '<option value="">-- Vui lòng chọn phim --</option>';
                moviesData.forEach(movie => movieSelect.innerHTML += `<option value="${movie.id}" data-duration="${movie.durationInMinutes}">${movie.title}</option>`);

                roomSelect.innerHTML = '<option value="">-- Chờ chọn rạp --</option>';
                roomSelect.disabled = true;
                popupForm.elements['status'].value = 'SCHEDULED';
                popupForm.elements['status'].disabled = true;
            }
            else if (button.classList.contains("js-edit-button")) {
                titleElement.textContent = "Sửa Lịch Chiếu";
                targetPopup.dataset.mode = "edit";
                targetPopup.dataset.id = data.id;

                cinemaSelect.innerHTML = '<option>Đang tải...</option>';
                roomSelect.innerHTML = '<option>Đang tải...</option>';
                movieSelect.innerHTML = '<option>Đang tải...</option>';
                popupForm.querySelectorAll('select, input').forEach(el => el.disabled = true);

                Promise.all([
                    new Promise((res, rej) => adminApi.getShowtimeById(data.id, { success: res, error: rej })),
                    new Promise((res, rej) => adminApi.getCinemasWithRooms({ success: res, error: rej })),
                    new Promise((res, rej) => adminApi.getMovies({ success: page => res(page.content || []), error: rej }))
                ]).then(([showtime, cinemas, movies]) => {
                    // Đổ dữ liệu phim và rạp trước
                    movieSelect.innerHTML = '<option value="">-- Chọn phim --</option>';
                    movies.forEach(movie => movieSelect.innerHTML += `<option value="${movie.id}" data-duration="${movie.durationInMinutes}">${movie.title}</option>`);

                    cinemaSelect.innerHTML = '<option value="">-- Chọn rạp --</option>';
                    cinemas.forEach(cinema => cinemaSelect.innerHTML += `<option value="${cinema.id}">${cinema.name}</option>`);

                    // === LOGIC MỚI: TÌM RẠP CHA TỪ ROOM ID ===
                    let parentCinema = null;
                    for (const cinema of cinemas) {
                        if (cinema.rooms && cinema.rooms.some(room => room.id === showtime.roomId)) {
                            parentCinema = cinema;
                            break;
                        }
                    }

                    if (parentCinema) {
                        // Đổ dữ liệu phòng từ rạp cha đã tìm thấy
                        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>';
                        parentCinema.rooms.forEach(room => {
                            roomSelect.innerHTML += `<option value="${room.id}">${room.name}</option>`;
                        });

                        // Giờ chúng ta đã có tất cả ID, hãy gán giá trị
                        const [datePart, timePart] = showtime.startTime.split('T');
                        cinemaSelect.value = String(parentCinema.id);
                        roomSelect.value = String(showtime.roomId);
                        movieSelect.value = String(showtime.movieId);

                        popupForm.elements['price'].value = showtime.price;
                        popupForm.elements['date'].value = datePart; // Gán trực tiếp chuỗi ngày
                        popupForm.elements['time'].value = timePart.slice(0, 5);
                        popupForm.elements['status'].value = showtime.status || 'SCHEDULED';
                    } else {
                        // Xử lý trường hợp không tìm thấy
                        lib.showNotify({ type: 'error', title: 'Lỗi Dữ Liệu', message: 'Không tìm thấy rạp chứa phòng của suất chiếu này.' });
                        roomSelect.innerHTML = '<option value="">-- Lỗi --</option>';
                    }

                    // Áp dụng trạng thái không cho sửa
                    cinemaSelect.disabled = true;
                    roomSelect.disabled = true;
                    movieSelect.disabled = true;

                    // Mở khóa các trường được phép sửa
                    popupForm.elements['price'].disabled = false;
                    popupForm.elements['date'].disabled = false;
                    popupForm.elements['time'].disabled = false;
                    popupForm.elements['status'].disabled = false;

                }).catch(err => {
                    lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không thể tải đầy đủ dữ liệu suất chiếu.' });
                });
            }
            break;

        case "#seat-editor-popup":
            const roomId = button.dataset.roomId;
            const roomName = button.dataset.roomName;
            const modalTitle = targetPopup.querySelector('#seat-editor-title');
            const gridContainer = targetPopup.querySelector('#seat-editor-grid');
            const saveBtn = targetPopup.querySelector('#save-seat-map-btn');

            modalTitle.textContent = `Sơ đồ ghế: ${roomName}`;
            gridContainer.innerHTML = '<p>Đang tải sơ đồ ghế...</p>';
            saveBtn.dataset.roomId = roomId;

            adminApi.getSeatsByRoom(roomId, {
                success: (seats) => {
                    renderSeatEditor(seats, gridContainer);
                },
                error: (err) => {
                    gridContainer.innerHTML = `<p class="text-danger">Lỗi khi tải sơ đồ ghế.</p>`;
                }
            });
            break;


        case "#logout-confirm-popup":
            break;
    }
    targetPopup.classList.add("active");
}

function fetchAndRenderUsers(query = "") {
    adminApi.getUsers({
        success: (pageData) => {
            currentUserList = pageData.content || [];
            renderUserTable(currentUserList);
            renderOrUpdatePagination('users-pagination', pageData, fetchAndRenderUsers);
        },
        error: (err) => {
            console.error("Lỗi fetch user:", err);
            const tbody = document.getElementById("user-list");
            if (tbody)
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: red;">Không thể tải dữ liệu. Vui lòng kiểm tra lại.</td></tr>`;
        }
    }, query);
}

function renderUserTable(users) {
    const tbody = document.getElementById("user-list");
    if (!tbody) return;
    tbody.innerHTML = "";
    users.forEach(user => {
        const row = document.createElement("tr");
        const roleUpper = (user.role || "").toUpperCase();
        const showDelete = roleUpper !== 'USER';

        row.innerHTML = `
            <td>${user.fullname || user.fullName || ""}</td>
            <td>${user.email || ""}</td>
            <td>${user.joinDate || ""}</td>
            <td>${user.role || ""}</td>
            <td>
                <button class="action-btn edit js-open-popup js-edit-button"
                    data-popup-target="#user-form-popup"
                    data-id="${user.id}"
                    data-name="${user.fullname || user.fullName || ""}">
                    <i class="fas fa-edit"></i>
                </button>
                ${showDelete ? `
                <button class="action-btn delete js-open-popup"
                    data-popup-target="#delete-confirm-popup"
                    data-id="${user.id}"
                    data-item-type="user" 
                    data-item-name="người dùng ${user.fullname || user.fullName || ""}">
                    <i class="fas fa-user-slash"></i>
                </button>` : ``}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function fetchAndRenderMovies(query = "") {
    const tbody = document.querySelector("#manage-movies tbody");
    if (!tbody) return;
    adminApi.getMovies({
        success: (pageData) => {
            currentMovieList = pageData.content || [];
            renderMoviesTable(currentMovieList);
            renderOrUpdatePagination('movies-pagination', pageData, fetchAndRenderMovies);
        },
        error: (err) => {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: red;">Không thể tải danh sách phim.</td></tr>`;
        }
    }, query);
}

function renderMoviesTable(movies) {
    const tbody = document.querySelector("#manage-movies tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    movies.forEach(movie => {
        const row = document.createElement("tr");
        const statusClass = movie.status.toLowerCase().replace('_', '-');
        row.innerHTML = `
            <td><img src="${movie.posterUrl}" class="table-poster"/></td>
            <td>${movie.title}</td>
            <td>${movie.durationInMinutes} phút</td>
            <td>${movie.genres || ''}</td>
            <td><span class="status-tag ${statusClass}">${movie.status.replace('_', ' ')}</span></td>
            <td>
                <button class="action-btn edit js-open-popup js-edit-button" 
                    data-popup-target="#movie-form-popup" 
                    data-id="${movie.id}"
                    data-title="${movie.title}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn trailer-btn" data-trailer-url="${movie.trailerUrl || ''}" data-title="${movie.title}"><i class="fas fa-play-circle"></i></button>
                <button class="action-btn delete js-open-popup" data-popup-target="#delete-confirm-popup" data-item-type="movie" data-id="${movie.id}" data-item-name="${movie.title}"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}


function uploadFile(file, callbacks = {}) {
    const formData = new FormData();
    formData.append('file', file);

    $.ajax({
        url: `${API_BASE_URL}/admin/files/upload`,
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`
        },
        success: callbacks.success,
        error: (jqXHR) => {
            if (callbacks.error) {
                const errorData = jqXHR.responseJSON || { error: 'Lỗi không xác định.' };
                callbacks.error(errorData);
            }
        },
        xhr: function () {
            const xhr = new window.XMLHttpRequest();
            xhr.upload.addEventListener('progress', function (evt) {
                if (evt.lengthComputable && callbacks.progress) {
                    const percentComplete = evt.loaded / evt.total * 100;
                    callbacks.progress(percentComplete);
                }
            }, false);
            return xhr;
        }
    });
}

function setupTrailerViewer() {
    const trailerContainer = document.getElementById('trailer-viewer-container');
    const trailerIframe = document.getElementById('trailer-iframe');
    const trailerTitle = document.getElementById('trailer-movie-title');
    const closeTrailerBtn = document.getElementById('close-trailer-btn');
    const movieTableBody = document.querySelector("#manage-movies tbody");

    if (!trailerContainer || !movieTableBody) return;

    function getYouTubeEmbedUrl(url) {
        if (!url) return "";
        let videoId = '';
        if (url.includes("youtube.com/watch?v=")) {
            videoId = url.split('v=')[1].split('&')[0];
        } else if (url.includes("youtu.be/")) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}` : "";
    }

    movieTableBody.addEventListener('click', function (event) {
        const trailerButton = event.target.closest('.trailer-btn');
        if (trailerButton) {
            const url = trailerButton.dataset.trailerUrl;
            const title = trailerButton.dataset.title;
            const embedUrl = getYouTubeEmbedUrl(url);

            if (embedUrl) {
                trailerTitle.textContent = `Trailer: ${title}`;
                trailerIframe.src = embedUrl;
                trailerContainer.classList.add('active');
            } else {
                lib.showNotify({ type: 'warning', title: 'URL không hợp lệ', message: 'URL trailer trống hoặc không được hỗ trợ.' });
            }
        }
    });

    closeTrailerBtn.addEventListener('click', () => {
        trailerContainer.classList.remove('active');
        trailerIframe.src = "";
    });
}

function setupGlobalSearch() {
    const searchInput = document.getElementById('global-search-input');
    if (!searchInput) return;
    const searchHandlers = {
        'manage-users': fetchAndRenderUsers,
        'manage-movies': fetchAndRenderMovies,
        'manage-news': fetchAndRenderNews,
        'manage-cinemas': fetchAndRenderCinemas,
        'manage-schedules': fetchAndRenderShowtimes,
        'manage-bookings': fetchAndRenderBookings,
    };

    let searchTimeout;

    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);

        const query = searchInput.value.trim();
        const activeSection = document.querySelector('.content-section.active');
        if (!activeSection) return;

        const activeTabId = activeSection.id;
        const handler = searchHandlers[activeTabId];

        if (handler) {
            searchTimeout = setTimeout(() => {
                handler(query);
            }, 300);
        }
    });
}

function fetchAndRenderNews(query = "") {
    const tbody = document.querySelector("#manage-news tbody");
    if (!tbody) return;

    adminApi.getNews({
        success: (pageData) => {
            currentNewsList = pageData.content || [];
            renderNewsTable(currentNewsList);
            renderOrUpdatePagination('news-pagination', pageData, fetchAndRenderNews);
        },
        error: (err) => {
            console.error("Lỗi khi tải tin tức:", err);
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: red;">Không thể tải dữ liệu tin tức.</td></tr>`;
        }
    }, query);
}
function renderNewsTable(newsList) {
    const tbody = document.querySelector("#manage-news tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    if (newsList.length === 0) {
        // Cập nhật colspan để khớp với số cột mới (7 cột)
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Chưa có bài viết nào.</td></tr>`;
        return;
    }

    newsList.forEach(news => {
        const row = document.createElement("tr");
        const statusClass = news.status === 'published' ? 'published' : 'draft';
        const statusText = news.status === 'published' ? 'Đã xuất bản' : 'Bản nháp';
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = news.content || '';
        const plainTextContent = tempDiv.textContent || tempDiv.innerText || '';
        const excerpt = plainTextContent.substring(0, 50) + (plainTextContent.length > 50 ? '...' : '');

        row.innerHTML = `
            <td><img src="${news.thumbnail || 'https://via.placeholder.com/50x75'}" class="table-poster"/></td>
            <td>${news.title}</td>
            <td>${excerpt}</td>
            <td>${news.category}</td>
            <td>${new Date(news.createdAt).toLocaleDateString('vi-VN')}</td>
            <td><span class="status-tag ${statusClass}">${statusText}</span></td>
            <td>
                <button class="action-btn edit js-open-popup js-edit-button"
                    data-popup-target="#news-form-popup"
                    data-id="${news.id}"
                    data-title="${news.title}"
                    data-category="${news.category}"
                    data-status="${news.status}"
                    data-thumbnail="${news.thumbnail || ''}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete js-open-popup"
                    data-popup-target="#delete-confirm-popup"
                    data-item-type="news"
                    data-id="${news.id}"
                    data-item-name="bài viết '${news.title}'">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}



let quillEditor;

function initializeQuillEditor() {
    // Chỉ khởi tạo nếu tìm thấy element
    if (document.getElementById('news-content-editor')) {
        quillEditor = new Quill('#news-content-editor', {
            theme: 'snow',
            modules: {
                toolbar: [
                    [{ 'header': [1, 2, false] }],
                    ['bold', 'italic', 'underline'],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    ['link', 'image', 'code-block'],
                    ['clean']
                ]
            },
            placeholder: 'Soạn thảo nội dung bài viết ở đây...'
        });
    }
}

/**
 * Thiết lập chức năng nhập nội dung từ file .docx
 */
function setupDocxImport() {
    const importBtn = document.getElementById('import-docx-btn');
    const fileInput = document.getElementById('docx-file-input');
    if (!importBtn || !fileInput) return;

    // Khi bấm nút "Nhập", giả lập một cú click vào input file ẩn
    importBtn.addEventListener('click', () => {
        fileInput.click();
    });

    // Khi người dùng đã chọn một file
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        lib.showNotify({ type: 'info', title: 'Đang xử lý', message: 'Vui lòng chờ trong khi chuyển đổi file...' });

        const reader = new FileReader();
        reader.onload = function (loadEvent) {
            const arrayBuffer = loadEvent.target.result;
            // Dùng mammoth.js để chuyển đổi
            mammoth.convertToHtml({ arrayBuffer: arrayBuffer })
                .then(result => {
                    if (quillEditor) {
                        quillEditor.clipboard.dangerouslyPasteHTML(0, result.value);
                        lib.showNotify({ type: 'success', title: 'Thành công', message: 'Đã nhập nội dung!' });
                    }
                })
                .catch(err => {
                    console.error("Lỗi khi chuyển đổi DOCX:", err);
                    lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không thể đọc file .docx này.' });
                });
        };

        reader.readAsArrayBuffer(file);
        fileInput.value = '';
    });
}

function fetchAndRenderCinemas(query = "") {
    const tbody = document.querySelector("#manage-cinemas tbody");
    if (!tbody) return;

    adminApi.getCinemas({
        success: (pageData) => {
            renderCinemasTable(pageData.content || []);
            renderOrUpdatePagination('cinemas-pagination', pageData, fetchAndRenderCinemas);
        },
        error: (err) => {
            console.error("Lỗi khi tải danh sách rạp:", err);
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: red;">Không thể tải dữ liệu rạp phim.</td></tr>`;
        }
    }, query);
}

function renderCinemasTable(cinemas) {
    const tbody = document.querySelector("#manage-cinemas tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    if (cinemas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Chưa có rạp phim nào.</td></tr>`;
        return;
    }

    cinemas.forEach(cinema => {
        const row = document.createElement("tr");
        // Lấy số lượng phòng chiếu từ danh sách rooms
        const roomCount = cinema.rooms ? cinema.rooms.length : 0;

        row.innerHTML = `
            <td>${cinema.name}</td>
            <td>${cinema.address}</td>
            <td>${cinema.city}</td>
            <td>${roomCount}</td>
            <td>
                <button class="action-btn edit js-open-popup js-edit-button"
                    data-popup-target="#cinema-form-popup"
                    data-id="${cinema.id}"
                    data-name="${cinema.name}"
                    data-address="${cinema.address}"
                    data-city="${cinema.city}"
                    data-rooms="${roomCount}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete js-open-popup"
                    data-popup-target="#delete-confirm-popup"
                    data-item-type="cinema"
                    data-id="${cinema.id}"
                    data-item-name="rạp '${cinema.name}'">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function fetchAndRenderShowtimes(query = "", pageNumber = 0) {
    const tbody = document.getElementById('schedules-list');
    if (!tbody) return;

    // Lấy giá trị từ bộ lọc mới
    const viewModeFilter = document.getElementById('schedule-view-filter');
    const viewMode = viewModeFilter ? viewModeFilter.value : 'UPCOMING';

    adminApi.getShowtimes({
        page: pageNumber,
        success: (pageData) => {
            const showtimes = pageData.content || [];
            renderShowtimesTable(showtimes);
            renderOrUpdatePagination('schedules-pagination', pageData, fetchAndRenderShowtimes);
        },
        error: (err) => {
            // ...
        }
    }, query, viewMode); 
}

function renderShowtimesTable(showtimes) {
    const tbody = document.getElementById('schedules-list');
    if (!tbody) return;
    tbody.innerHTML = "";

    if (showtimes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Chưa có lịch chiếu nào.</td></tr>`;
        return;
    }

    showtimes.forEach(st => {
        const row = document.createElement('tr');
        const startTime = new Date(st.startTime);
        const formattedTime = `${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')} ${startTime.toLocaleDateString('vi-VN')}`;
        const formattedPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(st.price);
        let statusText = 'Không xác định';
        let statusClass = '';
        if (st.status === 'SCHEDULED') {
            statusText = 'Đã lên lịch';
            statusClass = 'status-scheduled';
        } else if (st.status === 'CANCELLED') {
            statusText = 'Đã hủy';
            statusClass = 'status-cancelled';
        }

        row.innerHTML = `
            <td>${st.movieTitle}</td>
            <td>${st.cinemaName}</td>
            <td>${st.roomName}</td>
            <td>${formattedTime}</td>
            <td>${formattedPrice}</td>
            <td><span class="status-tag ${statusClass}">${statusText}</span></td> <!-- CELL MỚI -->
            <td>
                <button class="action-btn edit js-open-popup js-edit-button"
                    data-popup-target="#schedule-form-popup"
                    data-id="${st.id}">
                    <i class="fas fa-edit"></i>
                </button>

                <button class="action-btn delete js-open-popup"
                    data-popup-target="#delete-confirm-popup"
                    data-item-type="showtime"
                    data-id="${st.id}"
                    data-item-name="suất chiếu phim ${st.movieTitle} lúc ${formattedTime}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}


function setupScheduleManagement() {
    // Tải dữ liệu vào biến toàn cục một lần duy nhất khi trang load
    // để phục vụ cho chức năng "Thêm mới"
    adminApi.getCinemasWithRooms({
        success: (data) => { cinemasData = data || []; }
    });
    adminApi.getMovies({
        success: (page) => { moviesData = page.content || []; }
    });

    const cinemaSelect = document.getElementById('popup-schedule-cinema-select');
    const roomSelect = document.getElementById('popup-schedule-room-select');
    const scheduleForm = document.getElementById('popup-schedule-form');
    const popup = document.getElementById('schedule-form-popup');

    if (!scheduleForm) return;

    // Sự kiện change chỉ cần cho chức năng "Thêm mới"
    cinemaSelect.addEventListener('change', () => {
        if (popup.dataset.mode === 'add') { // Chỉ hoạt động khi thêm mới
            const cinemaId = parseInt(cinemaSelect.value);
            const selectedCinema = cinemasData.find(c => c.id === cinemaId);

            roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>';
            if (selectedCinema && selectedCinema.rooms) {
                selectedCinema.rooms.forEach(room => {
                    roomSelect.innerHTML += `<option value="${room.id}">${room.name}</option>`;
                });
                roomSelect.disabled = false;
            } else {
                roomSelect.disabled = true;
                roomSelect.innerHTML = '<option value="">-- Chờ chọn rạp --</option>';
            }
        }
    });

    scheduleForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const closeAllPopups = () => document.querySelectorAll(".modal-overlay").forEach(o => o.classList.remove("active"));
        const form = e.target;
        const mode = popup.dataset.mode;
        const showtimeId = popup.dataset.id;

        const date = form.elements['date'].value;
        const time = form.elements['time'].value;
        const movieId = form.elements['movie'].value;
        const roomId = form.elements['room'].value;
        const price = form.elements['price'].value;
        const status = form.elements['status'].value;

        if (!date || !time) {
            lib.showNotify({ type: 'error', title: 'Thiếu thông tin', message: 'Vui lòng chọn ngày và giờ chiếu.' });
            return;
        }
        const movieSelectEl = form.elements['movie'];
        const selectedOption = movieSelectEl.options[movieSelectEl.selectedIndex];
        const duration = selectedOption ? parseInt(selectedOption.dataset.duration, 10) : 0;

        if (!duration) {
            lib.showNotify({ type: 'error', title: 'Lỗi', message: 'Không tìm thấy thời lượng phim.' });
            return;
        }
        const startTime = `${date}T${time}:00`;
        const dateParts = date.split('-').map(Number);
        const timeParts = time.split(':').map(Number);
        const startTimeObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]);
        const endTimeObj = new Date(startTimeObj.getTime() + duration * 60000);

        // 3. Format endTime thành chuỗi "YYYY-MM-DDTHH:mm:ss" theo cách thủ công để tránh timezone
        const pad = (num) => String(num).padStart(2, '0');
        const endTimeDate = `${endTimeObj.getFullYear()}-${pad(endTimeObj.getMonth() + 1)}-${pad(endTimeObj.getDate())}`;
        const endTimeTime = `${pad(endTimeObj.getHours())}:${pad(endTimeObj.getMinutes())}:00`;
        const endTime = `${endTimeDate}T${endTimeTime}`;

        if (mode === 'add') {
            const createData = { roomId, movieId, startTime, endTime, price, status };
            adminApi.createShowtime(createData, {
                success: () => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: 'Đã tạo lịch chiếu mới.' });
                    closeAllPopups();
                    fetchAndRenderShowtimes();
                },
                error: (err) => lib.showNotify({ type: 'error', title: 'Thất bại', message: err.message })
            });
        } else {
            const updateData = { startTime, endTime, price, status };
            adminApi.updateShowtime(showtimeId, updateData, {
                success: () => {
                    lib.showNotify({ type: 'success', title: 'Thành công', message: 'Đã cập nhật lịch chiếu.' });
                    closeAllPopups();
                    fetchAndRenderShowtimes();
                },
                error: (err) => lib.showNotify({ type: 'error', title: 'Thất bại', message: err.message })
            });
        }
    });
}

function createRoomInputRow(room = {}) {
    const roomId = room.id || '';
    const roomName = room.name || '';
    const roomCapacity = room.capacity || '';
    const screenType = room.screenType || '_2D';
    const isActive = room.isActive !== undefined ? room.isActive : true;
    const manageSeatsBtn = roomId
        ? `<button type="button" class="action-btn manage-seats-btn js-open-popup"
                    data-popup-target="#seat-editor-popup"
                    data-room-id="${roomId}"
                    data-room-name="${roomName}">
             <i class="fas fa-couch"></i>
           </button>`
        : '';

    return `
        <div class="room-input-row" data-room-id="${roomId}">
            <div class="form-group">
                <label>Tên phòng</label>
                <input type="text" name="roomName" value="${roomName}" placeholder="Ví dụ: Phòng 1" required>
            </div>
            <div class="form-group">
                <label>Sức chứa</label>
                <input type="number" name="roomCapacity" value="${roomCapacity}" placeholder="Ví dụ: 120" required>
            </div>
            <div class="form-group">
                <label>Loại màn hình</label>
                <select name="roomScreenType">
                    <option value="_2D" ${screenType === '_2D' ? 'selected' : ''}>2D</option>
                    <option value="_3D" ${screenType === '_3D' ? 'selected' : ''}>3D</option>
                    <option value="IMAX" ${screenType === 'IMAX' ? 'selected' : ''}>IMAX</option>
                    <option value="GOLD_CLASS" ${screenType === 'GOLD_CLASS' ? 'selected' : ''}>Gold Class</option>
                </select>
            </div>
            <div class="form-group">
                <label>Trạng thái</label>
                <select name="roomIsActive">
                    <option value="true" ${isActive === true ? 'selected' : ''}>Hoạt động</option>
                    <option value="false" ${isActive === false ? 'selected' : ''}>Không hoạt động</option>
                </select>
            </div>
            <div class="room-actions">
                ${manageSeatsBtn}
                <button type="button" class="action-btn delete-room-btn"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `;
}


let initialSeatState = []; // Lưu trạng thái ghế ban đầu

function renderSeatEditor(seats, container) {
    container.innerHTML = '';
    initialSeatState = seats.map(s => ({ ...s }));
    const rows = 'ABCDEFGHIJKLMN'.split('');
    const cols = 12;
    rows.forEach(rowLabel => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-editor-row';

        const labelDiv = document.createElement('div');
        labelDiv.className = 'seat-label';
        labelDiv.textContent = rowLabel;
        rowDiv.appendChild(labelDiv);
        for (let i = 1; i <= cols; i++) {
            const seatNumber = i;
            const seat = initialSeatState.find(s => s.rowLabel === rowLabel && s.seatNumber === seatNumber);

            const seatDiv = document.createElement('div');
            seatDiv.className = 'seat-editor';
            seatDiv.textContent = i;
            seatDiv.dataset.row = rowLabel;
            seatDiv.dataset.number = seatNumber;

            if (seat) {
                seatDiv.classList.add('exists');
                seatDiv.dataset.seatId = seat.id;
            } else {
                seatDiv.classList.add('empty');
            }
            rowDiv.appendChild(seatDiv);
        }
        container.appendChild(rowDiv);
    });
}

function renderOrUpdatePagination(containerId, pageData, fetchFunction) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.error("Pagination container not found:", containerId);
        return;
    }
    container.innerHTML = '';
    const currentPage = pageData.number;
    const totalPages = pageData.totalPages;
    if (totalPages <= 1) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'flex';
    let paginationHtml = `<button class="pagination-btn" data-page="${currentPage - 1}" ${currentPage === 0 ? 'disabled' : ''}>&laquo;</button>`;
    let isEllipsisShown = false;
    for (let i = 0; i < totalPages; i++) {
        if (i === 0 || i === totalPages - 1 || Math.abs(i - currentPage) <= 2) {
            paginationHtml += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i + 1}</button>`;
            isEllipsisShown = false;
        } else if (!isEllipsisShown) {
            paginationHtml += `<span class="pagination-ellipsis">...</span>`;
            isEllipsisShown = true;
        }
    }
    paginationHtml += `<button class="pagination-btn" data-page="${currentPage + 1}" ${currentPage === totalPages - 1 ? 'disabled' : ''}>&raquo;</button>`;
    container.innerHTML = paginationHtml;
    container.addEventListener('click', (e) => {
        if (e.target.matches('.pagination-btn') && !e.target.disabled) {
            const pageNumber = parseInt(e.target.dataset.page, 10);
            const query = document.getElementById('global-search-input').value;

            if (fetchFunction) {
                fetchFunction(query, pageNumber);
            }
        }
    });
}

// function renderBookingsTable(bookings) {
//     const tbody = document.getElementById('bookings-list-tbody');
//     if (!tbody) return;
//     tbody.innerHTML = "";
//     if (!bookings || bookings.length === 0) {
//         tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Không có đơn đặt vé nào.</td></tr>`;
//         return;
//     }
//     bookings.forEach(booking => {
//         const row = document.createElement('tr');
//         const startTime = new Date(booking.startTime).toLocaleString('vi-VN');
//         const bookingTime = new Date(booking.bookingTime).toLocaleDateString('vi-VN');
//         const totalPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice);
//         let statusText = 'N/A';
//         let statusClass = '';
//         if (booking.status === 'PAID') {
//             statusText = 'Đã thanh toán';
//             statusClass = 'status-confirmed';
//         } else if (booking.status === 'UNPAID') {
//             statusText = 'Chưa thanh toán';
//             statusClass = 'status-cancelled';
//         }
//         row.innerHTML = `
//             <td>#${booking.id}</td>
//             <td>${booking.userEmail}</td>
//             <td>${booking.movieTitle}</td>
//             <td>${startTime}</td>
//             <td>${totalPrice}</td>
//             <td>${bookingTime}</td>
//             <td><span class="status-tag ${statusClass}">${statusText}</span></td>
//         `;
//         tbody.appendChild(row);
//     });
// }

// Thay thế hàm renderBookingsTable cũ

function renderBookingsTable(bookings) {
    const tbody = document.getElementById('bookings-list-tbody');
    if (!tbody) return;
    tbody.innerHTML = "";
    if (!bookings || bookings.length === 0) {
        // Cập nhật colspan thành 8
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">Không có đơn đặt vé nào.</td></tr>`;
        return;
    }

    bookings.forEach(booking => {
        const row = document.createElement('tr');
        const startTime = new Date(booking.startTime).toLocaleString('vi-VN');
        const bookingTime = new Date(booking.bookingTime).toLocaleDateString('vi-VN');
        const totalPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice);

        let statusText = 'N/A';
        let statusClass = '';
        if (booking.status === 'PAID') {
            statusText = 'Đã thanh toán';
            statusClass = 'status-confirmed';
        } else if (booking.status === 'UNPAID') {
            statusText = 'Chưa thanh toán';
            statusClass = 'status-pending'; // Class mới cho trạng thái chờ
        } else if (booking.status === 'CANCELLED') {
            statusText = 'Đã hủy';
            statusClass = 'status-cancelled';
        }

        // Tạo ô Hành động một cách linh hoạt
        const actionCell = `<td>---</td>`;

        row.innerHTML = `
            <td>#${booking.id}</td>
            <td>${booking.userEmail}</td>
            <td>${booking.movieTitle}</td>
            <td>${startTime}</td>
            <td>${totalPrice}</td>
            <td>${bookingTime}</td>
            <td><span class="status-tag ${statusClass}">${statusText}</span></td>
            ${actionCell}
        `;
        tbody.appendChild(row);
    });
}


function fetchAndRenderBookings(query = "", pageNumber = 0) {
    adminApi.getBookings({
        page: pageNumber,
        success: (pageData) => {
            renderBookingsTable(pageData.content || []);
            renderOrUpdatePagination('bookings-pagination', pageData, fetchAndRenderBookings);
        },
        error: (err) => {
            document.getElementById('bookings-list-tbody').innerHTML = `<tr><td colspan="7" style="text-align:center; color: red;">Không thể tải dữ liệu đặt vé.</td></tr>`;
        }
    }, query);
}

function setupPaginationContainers() {
    const tabIds = [
        'manage-movies',
        'manage-schedules',
        'manage-cinemas',
        'manage-users',
        'manage-news',
        'manage-bookings',

    ];

    tabIds.forEach(tabId => {
        const tab = document.getElementById(tabId);
        const table = tab ? tab.querySelector('.content-table') : null;

        if (table) {
            const paginationId = tabId.replace('manage-', '') + '-pagination';
            if (!document.getElementById(paginationId)) {
                const container = document.createElement('div');
                container.id = paginationId;
                container.className = 'pagination-container';
                table.insertAdjacentElement('afterend', container);
            }
        }
    });
}

function applyRolePermissions() {
    try {
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) return;

        const userData = JSON.parse(userDataString);
        if (userData.role === 'STAFF') {
            document.querySelector('a[href="#manage-movies"]')?.parentElement.remove();
            document.querySelector('a[href="#manage-cinemas"]')?.parentElement.remove();
            document.querySelector('a[href="#manage-users"]')?.parentElement.remove();
            document.querySelector('a[href="#manage-news"]')?.parentElement.remove();
            document.querySelector('a[href="#settings"]')?.parentElement.remove();
            document.querySelectorAll('.js-add-button').forEach(btn => btn.style.display = 'none');
            document.querySelectorAll('.content-section:not(#manage-bookings) .js-edit-button').forEach(btn => btn.style.display = 'none');
            document.querySelectorAll('.content-section:not(#manage-bookings) .action-btn.delete').forEach(btn => btn.style.display = 'none');
        }
    } catch (e) {
        console.error("Error applying role permissions", e);
    }
}

// let stompClient = null;




function initializeCounterBooking() {
    // DOM elements
    const step1 = document.getElementById('step1-select-showtime');
    const step2 = document.getElementById('step2-select-seat');
    const datePicker = document.getElementById('booking-date-picker');
    const movieFilter = document.getElementById('booking-movie-filter');
    const cinemaFilter = document.getElementById('booking-cinema-filter');
    const showtimesList = document.getElementById('booking-showtimes-list');
    const seatMap = document.getElementById('booking-seat-map');
    const backBtn = document.getElementById('back-to-step1-btn');
    const confirmBtn = document.getElementById('confirm-counter-booking-btn');
    const summarySeats = document.getElementById('booking-selected-seats');
    const summaryPrice = document.getElementById('booking-total-price');
    const showtimeInfo = document.getElementById('selected-showtime-info');

    // State
    let currentShowtimes = [];
    let selectedShowtime = null;
    let selectedSeats = []; // Ghế admin đang chọn
    let holdToken = null;
    let stompClient = null;  // Token giữ chỗ cho phiên làm việc của nhân viên

    function connectWebSocket(showtimeId) {
        if (typeof StompJs === 'undefined' || typeof SockJS === 'undefined') {
            console.error("Lỗi: Thư viện StompJs hoặc SockJS chưa được tải.");
            return;
        }
        disconnectWebSocket();
        const socketUrl = WEBSOCKET_URL;
        stompClient = new StompJs.Client({
            webSocketFactory: () => new SockJS(socketUrl),
            debug: () => {},
            onConnect: (frame) => {
                console.log('Admin UI connected to WebSocket:', frame);
                stompClient.subscribe(`/topic/showtimes/${showtimeId}`, (message) => {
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
                        const selectedAdminSeatIds = new Set(selectedSeats.map(s => s.id));

                        if (payload.seatIds && Array.isArray(payload.seatIds)) {
                            payload.seatIds.forEach(seatId => {
                                if (selectedAdminSeatIds.has(seatId)) {
                                    return;
                                }

                                const seatElement = document.querySelector(`.seat-item[data-seat-id='${seatId}']`);
                                if (seatElement) {
                                    let newClass = '';
                                    if (['SEAT_HELD', 'SEAT_PENDING'].includes(payload.type)) {
                                        newClass = 'held'; // Gán màu cam
                                    } else if (payload.type === 'SEAT_CONFIRMED') {
                                        newClass = 'booked'; // Gán màu xám
                                    } else if (payload.type === 'SEAT_RELEASED') {
                                        newClass = 'available';
                                    }
                                    if (newClass) {
                                        seatElement.className = `seat-item ${newClass}`;
                                    }
                                }
                            });
                        }
                    } catch (e) {
                        console.error("Lỗi xử lý tin nhắn WebSocket (Admin):", e);
                    }
                });
            },
            onStompError: (frame) => {
                console.error('Broker reported error (Admin): ' + frame.headers['message']);
            }
        });
        stompClient.activate();
    }

    function disconnectWebSocket() {
        if (stompClient) {
            stompClient.deactivate();
            stompClient = null;
            console.log("Admin UI disconnected from WebSocket.");
        }
    }

    // --- FUNCTIONS ---
    function resetFlow() {
        if (selectedSeats.length > 0 && holdToken) {
            adminApi.releaseSeats(selectedShowtime.id, selectedSeats.map(s => s.id), holdToken, {});
        }
        step1.classList.add('active');
        step2.classList.remove('active');
        step2.style.display = 'none';
        selectedShowtime = null;
        selectedSeats = [];
        holdToken = null;
        seatMap.innerHTML = '';
        showtimesList.innerHTML = '<p class="placeholder-text">Vui lòng chọn ngày để xem suất chiếu.</p>';
        updateBookingSummary();
        disconnectWebSocket();
    }

    async function populateFilters() {
        const moviesPage = await new Promise(res => adminApi.getMovies({ success: res }));
        const cinemasPage = await new Promise(res => adminApi.getCinemas({ success: res }));

        movieFilter.innerHTML = '<option value="">Tất cả phim</option>';
        moviesPage.content.forEach(m => movieFilter.innerHTML += `<option value="${m.id}">${m.title}</option>`);

        cinemaFilter.innerHTML = '<option value="">Tất cả rạp</option>';
        cinemasPage.content.forEach(c => cinemaFilter.innerHTML += `<option value="${c.id}">${c.name}</option>`);
    }

    function fetchAndRenderShowtimesForBooking() {
        const date = datePicker.value;
        const movieId = movieFilter.value;
        const cinemaId = cinemaFilter.value;

        if (!date) return;
        showtimesList.innerHTML = '<div class="loader"></div>';

        const filters = {
            date: date,
            movieId: movieId,
            cinemaId: cinemaId
        };
        adminApi.getShowtimesForBooking(filters, {
            success: (pageData) => {
                currentShowtimes = pageData.content || [];
                renderShowtimesForBooking(pageData.content || []);
            },
            error: (err) => {
                showtimesList.innerHTML = '<p class="placeholder-text">Lỗi khi tải suất chiếu.</p>';
                console.error("Lỗi fetch showtimes for booking:", err);
            }
        });
    }

    function renderShowtimesForBooking(showtimes) {
        if (showtimes.length === 0) {
            showtimesList.innerHTML = '<p class="placeholder-text">Không có suất chiếu phù hợp.</p>';
            return;
        }
        const groupedByCinema = showtimes.reduce((acc, st) => {
            if (!acc[st.cinemaName]) {
                acc[st.cinemaName] = {};
            }
            if (!acc[st.cinemaName][st.movieTitle]) {
                acc[st.cinemaName][st.movieTitle] = [];
            }
            acc[st.cinemaName][st.movieTitle].push(st);
            return acc;
        }, {});

        let html = '';
        for (const cinemaName in groupedByCinema) {
            html += `<div class="showtime-group-admin"><h4><i class="fas fa-landmark"></i> ${cinemaName}</h4>`;
            for (const movieTitle in groupedByCinema[cinemaName]) {
                html += `<h5>${movieTitle}</h5><div class="showtime-slots-admin">`;
                groupedByCinema[cinemaName][movieTitle].forEach(st => {
                    const time = new Date(st.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                    html += `<div class="showtime-slot" data-showtime-id="${st.id}">${st.roomName} - ${time}</div>`;
                });
                html += `</div>`;
            }
            html += `</div>`;
        }
        showtimesList.innerHTML = html;
    }

    function handleShowtimeClick(e) {
        const target = e.target.closest('.showtime-slot');
        if (!target) return;

        const showtimeId = parseInt(target.dataset.showtimeId);
        selectedShowtime = currentShowtimes.find(st => st.id === showtimeId);

        if (!selectedShowtime) {
            console.error("Không tìm thấy thông tin suất chiếu với ID:", showtimeId);
            lib.showNotify({type: 'error', title: 'Lỗi', message: 'Không tìm thấy dữ liệu suất chiếu.'});
            return;
        }
        step1.classList.remove('active');
        step2.classList.add('active');
        step2.style.display = 'block';
        showtimeInfo.textContent = `Bước 2: Chọn Ghế - ${selectedShowtime.movieTitle} - ${new Date(selectedShowtime.startTime).toLocaleString('vi-VN')}`;
        seatMap.innerHTML = '<div class="loader"></div>';
        adminApi.getSeatStatus(showtimeId, {
            success: (seatStatus) => {
                renderSeatMapForBooking(seatStatus);
            },
            error: (err) => {
                seatMap.innerHTML = '<p class="placeholder-text error">Không thể tải sơ đồ ghế.</p>';
            }
        });
        connectWebSocket(showtimeId);
    }

    function renderSeatMapForBooking(seatStatus) {
        seatMap.innerHTML = '';
        if (!seatStatus || seatStatus.length === 0) {
            seatMap.innerHTML = '<p class="placeholder-text">Sơ đồ ghế cho phòng này chưa được thiết lập.</p>';
            return;
        }

        const selectedAdminSeatIds = new Set(selectedSeats.map(s => s.id));

        const seatsByRow = seatStatus.reduce((acc, seat) => {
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

                // LOGIC 4 TRẠNG THÁI CHO ADMIN
                switch (seat.status) {
                    case 'BOOKED':
                        seatClass = 'booked';
                        break;
                    case 'HELD':
                        seatClass = 'held'; // Bạn cần thêm class 'held' vào CSS của admin
                        break;
                    case 'AVAILABLE':
                    default:
                        seatClass = selectedAdminSeatIds.has(seat.seatId) ? 'selected' : 'available';
                        break;
                }

                seatDiv.className = `seat-item ${seatClass}`;
                seatDiv.dataset.seatId = seat.seatId;
                seatDiv.dataset.seatName = `${seat.rowLabel}${seat.seatNumber}`;
                seatDiv.textContent = seat.seatNumber;
                rowDiv.appendChild(seatDiv);
            });
            seatMap.appendChild(rowDiv);
        });
    }

    function handleSeatClick(e) {
        const seatElement = e.target.closest('.seat-item');
        // NGĂN CLICK VÀO GHẾ BOOKED HOẶC HELD
        if (!seatElement || seatElement.classList.contains('booked') || seatElement.classList.contains('held')) return;

        const seatId = parseInt(seatElement.dataset.seatId);
        const seatName = seatElement.dataset.seatName;
        const isSelected = seatElement.classList.contains('selected');

        if (isSelected) {
            // BỎ CHỌN GHẾ
            adminApi.releaseSeats(selectedShowtime.id, [seatId], holdToken, {
                success: () => {
                    seatElement.className = 'seat-item available'; // Trả về đúng trạng thái
                    selectedSeats = selectedSeats.filter(s => s.id !== seatId);
                    updateBookingSummary();
                }
            });
        } else if (seatElement.classList.contains('available')) {
            // CHỌN GHẾ
            adminApi.holdSeats(selectedShowtime.id, [seatId], holdToken, {
                success: (response) => {
                    if (response.holdToken) holdToken = response.holdToken;
                    seatElement.className = 'seat-item selected'; // Chuyển sang màu hồng
                    selectedSeats.push({ id: seatId, name: seatName });
                    updateBookingSummary();
                },
                error: (err) => {
                    lib.showNotify({ type: 'error', title: 'Ghế đã bị giữ', message: err.message || 'Ghế này vừa có người khác chọn.' });
                    adminApi.getSeatStatus(selectedShowtime.id, { success: renderSeatMapForBooking });
                }
            });
        }
    }

    function updateBookingSummary() {
        if (!selectedShowtime) return;
        summarySeats.textContent = selectedSeats.map(s => s.name).join(', ') || 'Chưa chọn';
        const total = selectedSeats.length * selectedShowtime.price;
        summaryPrice.textContent = `${total.toLocaleString('vi-VN')} VNĐ`;
        confirmBtn.disabled = selectedSeats.length === 0;
    }

    function handleConfirmBooking() {
        if (selectedSeats.length === 0 || !selectedShowtime) return;

        const payload = {
            showtimeId: selectedShowtime.id,
            seatIds: selectedSeats.map(s => s.id),
            holdToken
        };
        console.log("SENDING PAYLOAD:", JSON.stringify(payload, null, 2));
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

        adminApi.createCounterBooking(payload, {
            success: (bookingResponse) => {
                lib.showNotify({ type: 'success', title: 'Thành công', message: `Đã tạo đơn hàng #${bookingResponse.id}` });
                resetFlow();
                fetchAndRenderShowtimesForBooking();
                fetchAndRenderBookings();
            },
            error: (err) => {
                lib.showNotify({ type: 'error', title: 'Thất bại', message: err.message });
                confirmBtn.disabled = false;
                confirmBtn.textContent = 'Xác Nhận & In Vé';
                adminApi.getSeatStatus(selectedShowtime.id, { success: renderSeatMapForBooking });
            }
        });
    }

    // --- EVENT LISTENERS ---
    datePicker.addEventListener('change', fetchAndRenderShowtimesForBooking);
    movieFilter.addEventListener('change', fetchAndRenderShowtimesForBooking); // Sửa từ renderShowtimes...
    cinemaFilter.addEventListener('change', fetchAndRenderShowtimesForBooking);
    showtimesList.addEventListener('click', handleShowtimeClick);
    seatMap.addEventListener('click', handleSeatClick);
    backBtn.addEventListener('click', resetFlow);
    confirmBtn.addEventListener('click', handleConfirmBooking);

    // --- INITIALIZATION ---
    datePicker.value = new Date().toISOString().split('T')[0];
    populateFilters().then(() => {
        fetchAndRenderShowtimesForBooking();
    });
}
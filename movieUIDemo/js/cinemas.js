document.addEventListener('DOMContentLoaded', () => {
    initializeCinemasPage();
});

const cinemasApi = {
    getAllPublicCinemas: (callbacks) => {
        lib.get({
            url: `${API_BASE_URL}/cinemas`,
            ...callbacks
        });
    }
};

function initializeCinemasPage() {
    fetchAndRenderCinemas();
}

function fetchAndRenderCinemas() {
    const cinemaGrid = document.querySelector('.cinemas-list-grid');
    if (!cinemaGrid) return;

    cinemaGrid.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';

    cinemasApi.getAllPublicCinemas({
        success: (cinemas) => {
            renderCinemaCards(cinemas);
        },
        error: (err) => {
            console.error("Lỗi khi tải danh sách rạp:", err);
            cinemaGrid.innerHTML = '<p class="error-message">Không thể tải danh sách rạp. Vui lòng thử lại sau.</p>';
        }
    });
}


function renderCinemaCards(cinemas) {
    const cinemaGrid = document.querySelector('.cinemas-list-grid');
    const filterCity = document.getElementById('filter-city');
    if (!cinemaGrid || !filterCity) return;

    cinemaGrid.innerHTML = '';
    if (!cinemas || cinemas.length === 0) {
        cinemaGrid.innerHTML = '<p>Không tìm thấy hệ thống rạp nào.</p>';
        return;
    }

    const cities = [...new Set(cinemas.map(c => c.city))];
    filterCity.innerHTML = '<option value="all">Tất Cả Khu Vực</option>';
    cities.forEach(city => {
        filterCity.innerHTML += `<option value="${city}">${city}</option>`;
    });

    cinemas.forEach(cinema => {
        const cinemaCardHtml = `
            <div class="cinema-card" data-city="${cinema.city}">
                <div class="cinema-card-image">
                    <img src="../assets/image/logo.png" alt="${cinema.name}">
                </div>
                <div class="cinema-card-content">
                    <h3 class="cinema-name">${cinema.name}</h3>
                    <p class="cinema-address"><i class="fas fa-map-marker-alt"></i> ${cinema.address}</p>
                    <div class="cinema-tags">
                        ${cinema.rooms.map(room => `<span class="tag-feature">${room.screenType.replace('_', '')}</span>`).slice(0, 3).join('')}
                    </div>
                    <div class="cinema-actions">
                        <a href="schedules.html?cinemaId=${cinema.id}" class="btn btn-primary">Xem Lịch Chiếu</a>
                    </div>
                </div>
            </div>`;
        cinemaGrid.innerHTML += cinemaCardHtml;
    });

    setupCityFilter();
}

function setupCityFilter() {
    const filterCity = document.getElementById('filter-city');
    const cinemaCards = document.querySelectorAll('.cinema-card');

    filterCity.addEventListener('change', () => {
        const selectedCity = filterCity.value;
        cinemaCards.forEach(card => {
            if (selectedCity === 'all' || selectedCity === card.dataset.city) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}
function initializeHomepage() {
    console.log("Khởi tạo các chức năng cho trang chủ...");
    loadHeroBanner();
    setupCinemasInteraction();
    fetchAndRenderHomepageMovies();
    fetchAndRenderHomepageNews();
    setupTrailerModalLogic();
}

const moviesApi = {
    getMovies: function (options) {
        const queryParams = new URLSearchParams({

            status: options.status,
            page: options.page,
            size: options.size,
            sort: options.sort
        });
        const url = `${API_BASE_URL}/movies?${queryParams.toString()}`;
        lib.get({ url: url, success: options.success, error: options.error });
    },

    getNews: function (options) {
        const params = new URLSearchParams({
            page: options.page || 0,
            size: options.size || 3
        });
        const url = `${API_BASE_URL}/news?${params.toString()}`;
        lib.get({ url: url, success: options.success, error: options.error });
    }
};

function fetchAndRenderHomepageMovies() {
    const nowShowingContainer = document.getElementById('now-showing-grid');
    const comingSoonContainer = document.getElementById('coming-soon-carousel');
    if (!nowShowingContainer || !comingSoonContainer) return;

    moviesApi.getMovies({
        status: 'NOW_SHOWING', page: 0, size: 5, sort: 'releaseDate,desc',
        success: (pageData) => renderNowShowing(pageData.content, nowShowingContainer),
        error: (err) => {
            console.error("Lỗi tải phim Đang Chiếu:", err);
            nowShowingContainer.innerHTML = `<p>Không thể tải danh sách phim.</p>`;
        }
    });

    moviesApi.getMovies({
        status: 'COMING_SOON', page: 0, size: 10, sort: 'releaseDate,asc',
        success: (pageData) => renderComingSoon(pageData.content, comingSoonContainer),
        error: (err) => {
            console.error("Lỗi tải phim Sắp Chiếu:", err);
            comingSoonContainer.innerHTML = `<p>Không thể tải danh sách phim.</p>`;
        }
    });
}

function renderNowShowing(movies, container) {
    if (!movies || movies.length === 0) {
        container.innerHTML = '<p>Hiện chưa có phim nào đang chiếu.</p>';
        return;
    }
    let htmlContent = '';
    movies.forEach(movie => {
        htmlContent += `
            <div class="movie-card-vertical">
                <div class="flip-card-inner">
                    <div class="card-front">
                        <img src="${movie.posterUrl}" alt="Poster ${movie.title}" loading="lazy">
                        <p class="movie-caption">${movie.title}</p>
                    </div>
                    <div class="card-back">
                        <h3>${movie.title}</h3>
                        <p>${movie.description.substring(0, 100)}...</p>
                        <div class="card-buttons">
                            <a href="/movieUIDemo/pages/schedules.html?movieId=${movie.id}" class="btn btn-primary">
                                <i class="fas fa-ticket-alt"></i> Đặt Vé
                            </a>
                            
                            <!-- **SỬA LẠI:** Thêm class 'js-play-trailer' và data-movie-title -->
                            <button class="btn btn-secondary js-play-trailer" 
                                    data-trailer-url="${movie.trailerUrl || ''}" 
                                    data-movie-title="${movie.title}">
                                <i class="fas fa-play"></i> Trailer
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
    });
    container.innerHTML = htmlContent;
}

function renderComingSoon(movies, container) {
    if (!movies || movies.length === 0) {
        container.innerHTML = '<p>Hiện chưa có phim nào sắp chiếu.</p>';
        return;
    }
    let htmlContent = '';
    movies.forEach(movie => {
        const releaseDate = new Date(movie.releaseDate).toLocaleDateString('vi-VN');
        htmlContent += `
            <div class="movie-card-coming-soon">
                <a href="#" class="coming-soon-poster-link js-play-trailer" 
                   data-trailer-url="${movie.trailerUrl || ''}"
                   data-movie-title="${movie.title}">
                    <img src="${movie.posterUrl}" alt="Poster ${movie.title}" loading="lazy">
                    <div class="card-overlay"><i class="fas fa-play-circle"></i></div>
                </a>
                <div class="card-content">
                    <h4><a href="/pages/movie-details.html?id=${movie.id}">${movie.title}</a></h4>
                    <p>Khởi chiếu: ${releaseDate}</p>
                </div>
            </div>`;
    });
    container.innerHTML = htmlContent;
}



// function setupHeroSlider() {
//     const slides = document.querySelectorAll('.hero-slide');
//     const dots = document.querySelectorAll('.hero-slider-dots .dot');
//     if (slides.length === 0 || dots.length === 0) return;

//     let currentSlide = 0;
//     let slideInterval;

//     function showSlide(index) {
//         slides[currentSlide].classList.remove('active');
//         dots[currentSlide].classList.remove('active');
//         currentSlide = index;
//         slides[currentSlide].classList.add('active');
//         dots[currentSlide].classList.add('active');
//     }

//     function startSlider() {
//         slideInterval = setInterval(() => showSlide((currentSlide + 1) % slides.length), 5000);
//     }

//     dots.forEach(dot => {
//         dot.addEventListener('click', () => {
//             clearInterval(slideInterval);
//             showSlide(parseInt(dot.dataset.index));
//             startSlider();
//         });
//     });

//     startSlider();
// }

function loadHeroBanner() {
    const sliderContainer = document.querySelector('.hero-slider');
    const dotsContainer = document.querySelector('.hero-slider-dots');

    if (!sliderContainer || !dotsContainer) {
        console.error("Không tìm thấy container cho hero slider hoặc dots.");
        return;
    }

    moviesApi.getMovies({
        status: 'NOW_SHOWING', page: 0, size: 5, sort: 'releaseDate,desc',
        success: (pageData) => {
            const movies = pageData.content;
            if (!movies || movies.length === 0) {
                sliderContainer.innerHTML = '<div class="hero-slide active" style="background-image: url(\'../assets/image/default-banner.jpg\');"><div class="hero-content"><h1>Không có phim nào đang chiếu</h1></div></div>';
                return;
            }

            const randomMovies = movies.sort(() => 0.5 - Math.random()).slice(0, 3);

            sliderContainer.innerHTML = '';
            dotsContainer.innerHTML = '';

            randomMovies.forEach((movie, index) => {
                const slide = document.createElement('div');
                slide.className = 'hero-slide';
                slide.style.backgroundImage = `url('${movie.posterUrl}')`;

                slide.innerHTML = `
                    <div class="hero-content">
                        <h1>${movie.title}</h1>
                        <p>${movie.description.substring(0, 100)}...</p>
                    </div>
                `;
                sliderContainer.appendChild(slide);

                const dot = document.createElement('span');
                dot.className = 'dot';
                dot.dataset.index = index;
                dotsContainer.appendChild(dot);
            });

            initializeSliderFunctionality(randomMovies);
        },
        error: (err) => {
            console.error("Lỗi khi tải phim cho hero banner:", err);
            sliderContainer.innerHTML = '<div class="hero-slide active" style="background-image: url(\'../assets/image/default-banner.jpg\');"><div class="hero-content"><h1>Lỗi tải dữ liệu</h1><p>Vui lòng thử lại sau.</p></div></div>';
        }
    });
}

/**
 * Khởi tạo logic cho slider, dots và các nút chức năng
 * @param {Array} moviesData - Mảng dữ liệu của các phim đang hiển thị trên slider
 */
function initializeSliderFunctionality(moviesData) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-slider-dots .dot');
    const bookBtn = document.getElementById('hero-book-btn');
    const trailerBtn = document.getElementById('hero-trailer-btn');

    if (slides.length === 0 || !bookBtn || !trailerBtn) return;

    let currentSlide = 0;
    let slideInterval;

    function updateButtons(index) {
        const activeMovie = moviesData[index];
        if (!activeMovie) return;

        bookBtn.onclick = () => {
            window.location.href = `./movieUIDemo/pages/schedules.html?movieId=${activeMovie.id}`;
        };

        trailerBtn.classList.add('js-play-trailer');
        trailerBtn.dataset.trailerUrl = activeMovie.trailerUrl;
        trailerBtn.dataset.movieTitle = activeMovie.title;
    }

    function showSlide(index) {
        if (slides[currentSlide]) slides[currentSlide].classList.remove('active');
        if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

        currentSlide = index;

        if (slides[currentSlide]) slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) dots[currentSlide].classList.add('active');

        updateButtons(currentSlide);
    }

    function nextSlide() {
        const newIndex = (currentSlide + 1) % slides.length;
        showSlide(newIndex);
    }

    function startSlider() {
        stopSlider();
        slideInterval = setInterval(nextSlide, 5000);
    }

    function stopSlider() {
        clearInterval(slideInterval);
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.dataset.index);
            stopSlider();
            showSlide(index);
            startSlider();
        });
    });

    showSlide(0);
    startSlider();
}


function setupCinemasInteraction() {
    const cinemaItems = document.querySelectorAll('.cinema-item');
    const cinemaMap = document.getElementById('cinema-location-map');
    if (cinemaItems.length === 0 || !cinemaMap) return;

    const firstCinema = document.querySelector('.cinema-item.active');
    if (firstCinema) {
        cinemaMap.src = firstCinema.dataset.mapSrc;
    }

    cinemaItems.forEach(item => {
        item.addEventListener('click', () => {
            cinemaItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            cinemaMap.src = item.dataset.mapSrc;
        });
    });
}

function setupTrailerModalLogic() {
    const modal = document.getElementById('trailer-modal');
    if (!modal) return;

    const modalTitle = document.getElementById('trailer-modal-title');
    const iframe = document.getElementById('trailer-iframe');
    const closeBtn = modal.querySelector('.close-modal-btn');

    function getYouTubeEmbedUrl(url) {
        if (!url) return "";
        let videoId = '';
        if (url.includes("youtube.com/watch?v=")) {
            videoId = new URL(url).searchParams.get('v');
        } else if (url.includes("youtu.be/")) {
            videoId = new URL(url).pathname.substring(1);
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : "";
    }

    document.body.addEventListener('click', (event) => {
        const playButton = event.target.closest('.js-play-trailer');
        if (playButton) {
            event.preventDefault();
            const trailerUrl = playButton.dataset.trailerUrl;
            const movieTitle = playButton.dataset.movieTitle;
            const embedUrl = getYouTubeEmbedUrl(trailerUrl);

            if (embedUrl) {
                modalTitle.textContent = `Trailer: ${movieTitle}`;
                iframe.src = embedUrl;
                modal.classList.add('active');
            } else {
                alert('Trailer cho phim này hiện không có sẵn.');
            }
        }
    });

    function closeModal() {
        modal.classList.remove('active');
        iframe.src = '';
    }

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });
}

function fetchAndRenderHomepageNews() {
    const newsContainer = document.getElementById('homepage-news-grid');
    if (!newsContainer) return;

    moviesApi.getNews({
        page: 0,
        size: 3, // Chỉ lấy 3 bài viết mới nhất
        success: (pageData) => {
            const articles = pageData.content;
            if (!articles || articles.length === 0) {
                newsContainer.innerHTML = '<p>Chưa có tin tức nào.</p>';
                return;
            }

            // Xóa thông báo "Đang tải..."
            newsContainer.innerHTML = ''; 

            articles.forEach(article => {
                // Rút gọn nội dung để làm đoạn trích
                const excerpt = article.content.replace(/<[^>]+>/g, '').substring(0, 80) + '...';

                const newsCardHTML = `
                    <div class="movie-card-horizontal">
                        <a href="./pages/news-details.html?id=${article.id}" class="news-card-image-link">
                           <img src="${article.thumbnail || './assets/image/placeholder.png'}" alt="${article.title}">
                        </a>
                        <div class="movie-info">
                            <h3><a href="./pages/news-details.html?id=${article.id}">${article.title}</a></h3>
                            <p>${excerpt}</p>
                            <a href="./pages/news-details.html?id=${article.id}" class="btn btn-dark">Đọc Thêm</a>
                        </div>
                    </div>
                `;
                newsContainer.insertAdjacentHTML('beforeend', newsCardHTML);
            });
        },
        error: (err) => {
            console.error("Lỗi khi tải tin tức cho trang chủ:", err);
            newsContainer.innerHTML = '<p>Không thể tải tin tức.</p>';
        }
    });
}
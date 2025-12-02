// API 설정
const API_KEY = '8153cef28231294661d4d81e13b61234';
const API_URL = 'https://api.themoviedb.org/3/movie/now_playing';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM 요소
const moviesGrid = document.getElementById('moviesGrid');

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', fetchNowPlayingMovies);

/**
 * TMDB API에서 현재 상영 중인 영화들을 가져옵니다
 */
async function fetchNowPlayingMovies() {
    try {
        moviesGrid.innerHTML = '<div class="loading">로딩 중...</div>';

        const params = new URLSearchParams({
            api_key: API_KEY,
            language: 'ko-KR',
            page: 1,
            region: 'KR'
        });

        const response = await fetch(`${API_URL}?${params}`);

        if (!response.ok) {
            throw new Error(`API 오류: ${response.status}`);
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            moviesGrid.innerHTML = '<div class="error">영화를 찾을 수 없습니다.</div>';
            return;
        }

        // 영화 카드들을 생성하고 화면에 표시
        displayMovies(data.results);

    } catch (error) {
        console.error('에러 발생:', error);
        moviesGrid.innerHTML = `<div class="error">데이터를 불러올 수 없습니다. 다시 시도해주세요.</div>`;
    }
}

/**
 * 영화 데이터를 화면에 표시합니다
 * @param {Array} movies - 영화 배열
 */
function displayMovies(movies) {
    moviesGrid.innerHTML = '';

    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesGrid.appendChild(movieCard);
    });
}

/**
 * 개봉일자를 포맷팅합니다
 * @param {string} dateString - 날짜 문자열 (YYYY-MM-DD)
 * @returns {string} 포맷된 날짜
 */
function formatReleaseDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    
    return date.toLocaleDateString('ko-KR', options);
}

/**
 * 개별 영화 카드 요소를 생성합니다
 * @param {Object} movie - 영화 객체
 * @returns {HTMLElement} 영화 카드 요소
 */
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';

    // 포스터 이미지 URL
    const posterURL = movie.poster_path
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/200x300?text=No+Image';

    // 영화 제목 (한글이 없으면 영문)
    const title = movie.title || 'Unknown';

    // 평점
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

    // 개봉일자
    const releaseDate = formatReleaseDate(movie.release_date);

    card.innerHTML = `
        <img src="${posterURL}" alt="${title}" class="movie-poster" loading="lazy">
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-rating">⭐ ${rating}/10</div>
            <div class="movie-release-date">📅 ${releaseDate}</div>
        </div>
    `;

    // 카드 클릭 시 상세 정보 표시 (선택사항)
    card.addEventListener('mouseenter', () => {
        card.style.zIndex = '10';
    });

    return card;
}

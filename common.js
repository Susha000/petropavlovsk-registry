// ============================================================
// Общие компоненты интерфейса (навигация, подвал)
// ============================================================

const NAV_ITEMS = [
    { href: 'index.html', label: 'Главная', icon: 'bi-house-door' },
    { href: 'registry.html', label: 'Реестр организаций', icon: 'bi-building' },
    { href: 'funding.html', label: 'Финансирование', icon: 'bi-cash-coin' },
    { href: 'statistics.html', label: 'Статистика', icon: 'bi-bar-chart-line' }
];

function renderNavbar(activePage) {
    const navLinks = NAV_ITEMS.map(item => {
        const isActive = item.href === activePage ? 'active' : '';
        return `
            <li class="nav-item">
                <a class="nav-link ${isActive}" href="${item.href}">
                    <i class="bi ${item.icon} me-1"></i>${item.label}
                </a>
            </li>`;
    }).join('');

    const navbarHtml = `
    <nav class="navbar navbar-expand-lg navbar-gov sticky-top">
        <div class="container">
            <a class="navbar-brand" href="index.html">
                <span class="emblem">РБ</span>
                <span>Реестр получателей<br>бюджетных средств г. Петропавловск</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain" style="filter: invert(1);">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navMain">
                <ul class="navbar-nav ms-auto gap-2">
                    ${navLinks}
                </ul>
            </div>
        </div>
    </nav>`;

    document.getElementById('navbar-container').innerHTML = navbarHtml;
}

function renderFooter() {
    const footerHtml = `
    <footer class="footer-gov">
        <div class="container">
            <div class="row">
                <div class="col-md-8">
                    <strong>Реестр получателей бюджетных средств города Петропавловск</strong><br>
                    Информационная система учёта организаций, финансируемых из государственного бюджета.
                    Северо-Казахстанская область, Республика Казахстан.
                </div>
                <div class="col-md-4 text-md-end mt-3 mt-md-0">
                    <div>Учебный проект — производственная практика</div>
                    <div>Технологии: HTML5, CSS3, JS, Bootstrap 5, Chart.js, Supabase</div>
                    <div class="mt-2">&copy; ${new Date().getFullYear()} г. Петропавловск</div>
                </div>
            </div>
        </div>
    </footer>`;

    document.getElementById('footer-container').innerHTML = footerHtml;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: 0
    }).format(amount) + ' ₸';
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
}

function showError(container, message) {
    container.innerHTML = `
        <div class="alert alert-danger" role="alert">
            <i class="bi bi-exclamation-triangle me-2"></i>${message}
        </div>`;
}

function showLoader(container) {
    container.innerHTML = `
        <div class="text-center py-5">
            <div class="loader"></div>
            <p class="mt-3 text-muted">Загрузка данных...</p>
        </div>`;
}

// Иконки для категорий организаций
const CATEGORY_ICONS = {
    'Школы': 'bi-mortarboard',
    'Колледжи': 'bi-easel2',
    'Детские сады': 'bi-balloon',
    'Больницы': 'bi-hospital',
    'Поликлиники': 'bi-heart-pulse',
    'Университеты': 'bi-bank2',
    'Библиотеки': 'bi-book',
    'Музеи': 'bi-bank',
    'Спортивные школы': 'bi-trophy',
    'Дома культуры': 'bi-people',
    'Государственные учреждения': 'bi-building',
    'Коммунальные предприятия': 'bi-tools',
    'Иные бюджетные организации': 'bi-folder2'
};

function getCategoryIcon(category) {
    return CATEGORY_ICONS[category] || 'bi-building';
}

function getStatusBadge(status) {
    if (status === 'действующая') {
        return `<span class="badge-status-active">${status}</span>`;
    }
    return `<span class="badge-status-inactive">${status}</span>`;
}

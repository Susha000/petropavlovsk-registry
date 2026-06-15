// ============================================================
// Логика главной страницы (index.html)
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('index.html');
    renderFooter();
    loadStats();
    loadCategories();

    document.getElementById('quick-search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const query = document.getElementById('quick-search-input').value.trim();
        const url = query
            ? `registry.html?search=${encodeURIComponent(query)}`
            : 'registry.html';
        window.location.href = url;
    });
});

async function loadStats() {
    const container = document.getElementById('stats-container');

    try {
        // Общее количество организаций
        const { count: orgCount, error: orgError } = await supabaseClient
            .from('organizations')
            .select('*', { count: 'exact', head: true });

        if (orgError) throw orgError;

        // Общая сумма финансирования (последний доступный год)
        const { data: fundingData, error: fundingError } = await supabaseClient
            .from('funding')
            .select('amount, year');

        if (fundingError) throw fundingError;

        const totalFunding = fundingData.reduce((sum, row) => sum + Number(row.amount), 0);

        const years = [...new Set(fundingData.map(r => r.year))];
        const latestYear = Math.max(...years);
        const latestYearTotal = fundingData
            .filter(r => r.year === latestYear)
            .reduce((sum, row) => sum + Number(row.amount), 0);

        // Количество категорий
        const { count: catCount, error: catError } = await supabaseClient
            .from('categories')
            .select('*', { count: 'exact', head: true });

        if (catError) throw catError;

        container.innerHTML = `
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-building"></i></div>
                    <div class="stat-value">${orgCount}</div>
                    <div class="stat-label">Организаций в реестре</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-cash-stack"></i></div>
                    <div class="stat-value">${formatCurrency(totalFunding)}</div>
                    <div class="stat-label">Общий объём финансирования (все года)</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-calendar3"></i></div>
                    <div class="stat-value">${formatCurrency(latestYearTotal)}</div>
                    <div class="stat-label">Финансирование за ${latestYear} год</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-grid-3x3-gap"></i></div>
                    <div class="stat-value">${catCount}</div>
                    <div class="stat-label">Категорий организаций</div>
                </div>
            </div>
        `;
    } catch (err) {
        console.error(err);
        showError(container, 'Не удалось загрузить статистику. Проверьте подключение к Supabase (см. js/supabase-config.js).');
    }
}

async function loadCategories() {
    const container = document.getElementById('categories-container');

    try {
        const { data, error } = await supabaseClient
            .from('v_stats_by_category')
            .select('*');

        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-muted mb-0">Нет данных по категориям.</p></div>';
            return;
        }

        container.innerHTML = data.map(cat => `
            <div class="col-6 col-md-4 col-lg-3">
                <a href="registry.html?category=${encodeURIComponent(cat.category)}" class="text-decoration-none">
                    <div class="stat-card text-center">
                        <div class="stat-icon mx-auto"><i class="bi ${getCategoryIcon(cat.category)}"></i></div>
                        <div class="fw-bold text-dark">${cat.category}</div>
                        <div class="stat-label">${cat.organizations_count} организаций</div>
                    </div>
                </a>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
        showError(container, 'Не удалось загрузить категории. Проверьте подключение к Supabase.');
    }
}

// ============================================================
// Логика страницы статистики (statistics.html)
// ============================================================

const CHART_COLORS = [
    '#00529b', '#ffc72c', '#2e7d32', '#c62828', '#7b1fa2',
    '#00838f', '#ef6c00', '#5d4037', '#455a64', '#8d6e00',
    '#3949ab', '#00897b', '#d81b60'
];

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar('statistics.html');
    renderFooter();

    await loadSummaryStats();
    await loadCategoryChart();
    await loadYearChart();
    await loadTopOrganizationsChart();
});

async function loadSummaryStats() {
    const container = document.getElementById('summary-stats');

    try {
        const { data: catStats, error: catError } = await supabaseClient
            .from('v_stats_by_category')
            .select('*');

        if (catError) throw catError;

        const { data: yearStats, error: yearError } = await supabaseClient
            .from('v_stats_by_year')
            .select('*');

        if (yearError) throw yearError;

        const totalFunding = catStats.reduce((sum, c) => sum + Number(c.total_funding), 0);
        const totalOrgs = catStats.reduce((sum, c) => sum + Number(c.organizations_count), 0);
        const avgFunding = totalOrgs > 0 ? totalFunding / totalOrgs : 0;

        const topCategory = [...catStats].sort((a, b) => Number(b.total_funding) - Number(a.total_funding))[0];

        container.innerHTML = `
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-cash-stack"></i></div>
                    <div class="stat-value">${formatCurrency(totalFunding)}</div>
                    <div class="stat-label">Общий объём финансирования</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-building"></i></div>
                    <div class="stat-value">${totalOrgs}</div>
                    <div class="stat-label">Всего организаций</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-calculator"></i></div>
                    <div class="stat-value">${formatCurrency(avgFunding)}</div>
                    <div class="stat-label">Среднее финансирование на организацию</div>
                </div>
            </div>
            <div class="col-6 col-md-3">
                <div class="stat-card">
                    <div class="stat-icon"><i class="bi bi-star"></i></div>
                    <div class="stat-value" style="font-size:1.1rem;">${topCategory?.category || '—'}</div>
                    <div class="stat-label">Категория с наибольшим финансированием</div>
                </div>
            </div>
        `;

        renderCategoryTable(catStats, totalFunding);
    } catch (err) {
        console.error(err);
        showError(container, 'Не удалось загрузить общую статистику. Проверьте подключение к Supabase.');
    }
}

function renderCategoryTable(catStats, totalFunding) {
    const tbody = document.getElementById('category-table-body');

    const sorted = [...catStats].sort((a, b) => Number(b.total_funding) - Number(a.total_funding));

    tbody.innerHTML = sorted.map(cat => {
        const share = totalFunding > 0 ? (Number(cat.total_funding) / totalFunding * 100) : 0;
        return `
            <tr>
                <td><i class="bi ${getCategoryIcon(cat.category)} text-primary me-2"></i>${cat.category}</td>
                <td>${cat.organizations_count}</td>
                <td>${formatCurrency(Number(cat.total_funding))}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="progress flex-grow-1" style="height: 8px;">
                            <div class="progress-bar" style="width: ${share}%; background-color: var(--primary-color);"></div>
                        </div>
                        <span class="text-muted small">${share.toFixed(1)}%</span>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

async function loadCategoryChart() {
    const ctx = document.getElementById('category-pie-chart');

    try {
        const { data, error } = await supabaseClient
            .from('v_stats_by_category')
            .select('*');

        if (error) throw error;

        const filtered = data.filter(c => Number(c.total_funding) > 0);

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: filtered.map(c => c.category),
                datasets: [{
                    data: filtered.map(c => Number(c.total_funding)),
                    backgroundColor: CHART_COLORS
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
                }
            }
        });
    } catch (err) {
        console.error(err);
    }
}

async function loadYearChart() {
    const ctx = document.getElementById('year-bar-chart');

    try {
        const { data, error } = await supabaseClient
            .from('v_stats_by_year')
            .select('*')
            .order('year', { ascending: true });

        if (error) throw error;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(r => r.year),
                datasets: [{
                    label: 'Финансирование (тенге)',
                    data: data.map(r => Number(r.total_funding)),
                    borderColor: '#00529b',
                    backgroundColor: 'rgba(0, 83, 155, 0.15)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        ticks: {
                            callback: (value) => new Intl.NumberFormat('ru-RU', { notation: 'compact' }).format(value)
                        }
                    }
                }
            }
        });
    } catch (err) {
        console.error(err);
    }
}

async function loadTopOrganizationsChart() {
    const ctx = document.getElementById('top-orgs-chart');

    try {
        const { data, error } = await supabaseClient
            .from('v_organizations_full')
            .select('name, total_funding')
            .order('total_funding', { ascending: false })
            .limit(10);

        if (error) throw error;

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(o => o.name.length > 40 ? o.name.substring(0, 40) + '…' : o.name),
                datasets: [{
                    label: 'Финансирование (тенге)',
                    data: data.map(o => Number(o.total_funding)),
                    backgroundColor: '#ffc72c',
                    borderRadius: 6
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        ticks: {
                            callback: (value) => new Intl.NumberFormat('ru-RU', { notation: 'compact' }).format(value)
                        }
                    }
                }
            }
        });
    } catch (err) {
        console.error(err);
    }
}

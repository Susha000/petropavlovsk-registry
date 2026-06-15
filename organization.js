// ============================================================
// Логика страницы карточки организации (organization.html)
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar('');
    renderFooter();

    const params = new URLSearchParams(window.location.search);
    const orgId = params.get('id');

    if (!orgId) {
        showError(document.getElementById('org-content'), 'Не указан идентификатор организации.');
        return;
    }

    await loadOrganization(orgId);
});

async function loadOrganization(orgId) {
    const container = document.getElementById('org-content');

    try {
        // Основная информация об организации
        const { data: org, error: orgError } = await supabaseClient
            .from('organizations')
            .select(`
                id,
                name,
                bin,
                address,
                phone,
                director,
                status,
                created_at,
                category_id,
                categories!organizations_category_id_fkey ( name )
            `)
            .eq('id', orgId)
            .single();

        if (orgError) throw orgError;

        // Данные о финансировании
        const { data: funding, error: fundingError } = await supabaseClient
            .from('funding')
            .select('year, amount, source')
            .eq('organization_id', orgId)
            .order('year', { ascending: true });

        if (fundingError) throw fundingError;

        const totalFunding = funding.reduce((sum, f) => sum + Number(f.amount), 0);
        const categoryName = org.categories?.name || '—';

        container.innerHTML = `
            <div class="section-card">
                <div class="org-header">
                    <div class="org-icon"><i class="bi ${getCategoryIcon(categoryName)}"></i></div>
                    <div>
                        <h3 class="mb-1">${org.name}</h3>
                        <span class="badge-category me-2">${categoryName}</span>
                        ${getStatusBadge(org.status)}
                    </div>
                </div>

                <div class="row">
                    <div class="col-12 col-md-6">
                        <div class="info-row">
                            <span class="info-label">ID записи</span>
                            <span class="info-value">${org.id}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">БИН</span>
                            <span class="info-value">${org.bin}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Адрес</span>
                            <span class="info-value">${org.address}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Телефон</span>
                            <span class="info-value">${org.phone || '—'}</span>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <div class="info-row">
                            <span class="info-label">Руководитель</span>
                            <span class="info-value">${org.director}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Категория</span>
                            <span class="info-value">${categoryName}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Дата создания записи</span>
                            <span class="info-value">${formatDate(org.created_at)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Общее финансирование</span>
                            <span class="info-value">${formatCurrency(totalFunding)}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="demo-notice">
                <i class="bi bi-info-circle me-1"></i>
                Суммы финансирования являются <strong>учебным демонстрационным примером</strong>.
            </div>

            <div class="row g-4">
                <div class="col-12 col-lg-6">
                    <div class="section-card h-100">
                        <h6 class="section-title"><i class="bi bi-bar-chart me-2"></i>Финансирование по годам</h6>
                        <canvas id="org-funding-chart"></canvas>
                    </div>
                </div>
                <div class="col-12 col-lg-6">
                    <div class="section-card h-100">
                        <h6 class="section-title"><i class="bi bi-list-ul me-2"></i>История финансирования</h6>
                        <div class="table-responsive">
                            <table class="table table-gov table-hover align-middle">
                                <thead>
                                    <tr>
                                        <th>Год</th>
                                        <th>Сумма</th>
                                        <th>Источник</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${funding.length > 0 ? funding.map(f => `
                                        <tr>
                                            <td>${f.year}</td>
                                            <td>${formatCurrency(Number(f.amount))}</td>
                                            <td>${f.source}</td>
                                        </tr>
                                    `).join('') : `<tr><td colspan="3" class="text-center text-muted py-3">Данных нет</td></tr>`}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;

        renderOrgFundingChart(funding);

    } catch (err) {
        console.error(err);
        showError(container, 'Не удалось загрузить данные об организации. Проверьте подключение к Supabase или корректность идентификатора.');
    }
}

function renderOrgFundingChart(funding) {
    const ctx = document.getElementById('org-funding-chart');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: funding.map(f => f.year),
            datasets: [{
                label: 'Финансирование (тенге)',
                data: funding.map(f => Number(f.amount)),
                backgroundColor: '#00529b',
                borderRadius: 6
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
}

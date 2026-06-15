// ============================================================
// Логика страницы финансирования (funding.html)
// ============================================================

let allFundingRecords = [];
let yearChart = null;

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar('funding.html');
    renderFooter();

    await loadFundingData();

    document.getElementById('filter-search').addEventListener('input', renderTable);
    document.getElementById('filter-year').addEventListener('change', renderTable);
    document.getElementById('filter-source').addEventListener('change', renderTable);
    document.getElementById('filter-sort').addEventListener('change', renderTable);
});

async function loadFundingData() {
    const tbody = document.getElementById('funding-table-body');

    try {
        const { data, error } = await supabaseClient
            .from('funding')
            .select(`
                id,
                year,
                amount,
                source,
                organizations!funding_organization_id_fkey (
                    id,
                    name,
                    categories!organizations_category_id_fkey ( name )
                )
            `);

        if (error) throw error;

        allFundingRecords = (data || []).map(row => ({
            funding_id: row.id,
            year: row.year,
            amount: Number(row.amount),
            source: row.source,
            org_id: row.organizations?.id,
            org_name: row.organizations?.name || '—',
            category: row.organizations?.categories?.name || '—'
        }));

        populateYearFilter();
        populateSourceFilter();
        renderTable();
        renderYearChart();
    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-4">
            Не удалось загрузить данные о финансировании. Проверьте подключение к Supabase.
        </td></tr>`;
    }
}

function populateYearFilter() {
    const select = document.getElementById('filter-year');
    const years = [...new Set(allFundingRecords.map(r => r.year))].sort((a, b) => b - a);

    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        select.appendChild(option);
    });
}

function populateSourceFilter() {
    const select = document.getElementById('filter-source');
    const sources = [...new Set(allFundingRecords.map(r => r.source))].sort();

    sources.forEach(source => {
        const option = document.createElement('option');
        option.value = source;
        option.textContent = source;
        select.appendChild(option);
    });
}

function renderTable() {
    const tbody = document.getElementById('funding-table-body');
    const resultsCount = document.getElementById('results-count');

    const searchTerm = document.getElementById('filter-search').value.trim().toLowerCase();
    const yearFilter = document.getElementById('filter-year').value;
    const sourceFilter = document.getElementById('filter-source').value;
    const sortOption = document.getElementById('filter-sort').value;

    let filtered = [...allFundingRecords];

    if (searchTerm) {
        filtered = filtered.filter(r => r.org_name.toLowerCase().includes(searchTerm));
    }
    if (yearFilter) {
        filtered = filtered.filter(r => String(r.year) === String(yearFilter));
    }
    if (sourceFilter) {
        filtered = filtered.filter(r => r.source === sourceFilter);
    }

    switch (sortOption) {
        case 'amount_desc':
            filtered.sort((a, b) => b.amount - a.amount);
            break;
        case 'amount_asc':
            filtered.sort((a, b) => a.amount - b.amount);
            break;
        case 'year_desc':
            filtered.sort((a, b) => b.year - a.year);
            break;
        case 'year_asc':
            filtered.sort((a, b) => a.year - b.year);
            break;
    }

    resultsCount.textContent = `Записей о финансировании: ${filtered.length}`;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">Записи не найдены.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(r => `
        <tr onclick="window.location.href='organization.html?id=${r.org_id}'" style="cursor:pointer;">
            <td><strong>${r.org_name}</strong></td>
            <td><span class="badge-category">${r.category}</span></td>
            <td>${r.year}</td>
            <td>${formatCurrency(r.amount)}</td>
            <td>${r.source}</td>
        </tr>
    `).join('');
}

function renderYearChart() {
    const ctx = document.getElementById('funding-year-chart');

    const yearTotals = {};
    allFundingRecords.forEach(r => {
        yearTotals[r.year] = (yearTotals[r.year] || 0) + r.amount;
    });

    const years = Object.keys(yearTotals).sort();
    const totals = years.map(y => yearTotals[y]);

    if (yearChart) yearChart.destroy();

    yearChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: years,
            datasets: [{
                label: 'Общее финансирование (тенге)',
                data: totals,
                backgroundColor: '#00529b',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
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

// ============================================================
// Логика страницы реестра организаций (registry.html)
// ============================================================

let allOrganizations = [];
let allCategories = [];

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar('registry.html');
    renderFooter();

    await loadCategoryOptions();
    await loadYearOptions();
    await loadOrganizations();

    // Применяем параметры из URL (например, ?category=Школы или ?search=...)
    applyUrlParams();

    // Слушатели фильтров
    document.getElementById('filter-search').addEventListener('input', renderTable);
    document.getElementById('filter-category').addEventListener('change', renderTable);
    document.getElementById('filter-year').addEventListener('change', renderTable);
    document.getElementById('filter-sort').addEventListener('change', renderTable);
    document.getElementById('btn-reset').addEventListener('click', resetFilters);
});

function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const search = params.get('search');
    const category = params.get('category');

    if (search) {
        document.getElementById('filter-search').value = search;
    }
    if (category) {
        document.getElementById('filter-category').value = category;
    }

    renderTable();
}

async function loadCategoryOptions() {
    const select = document.getElementById('filter-category');

    try {
        const { data, error } = await supabaseClient
            .from('categories')
            .select('id, name')
            .order('name', { ascending: true });

        if (error) throw error;

        allCategories = data;

        data.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.name;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Ошибка загрузки категорий:', err);
    }
}

async function loadYearOptions() {
    const select = document.getElementById('filter-year');

    try {
        const { data, error } = await supabaseClient
            .from('funding')
            .select('year');

        if (error) throw error;

        const years = [...new Set(data.map(r => r.year))].sort((a, b) => b - a);

        years.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Ошибка загрузки годов:', err);
    }
}

async function loadOrganizations() {
    const tbody = document.getElementById('registry-table-body');

    try {
        const { data, error } = await supabaseClient
            .from('v_organizations_full')
            .select('*');

        if (error) throw error;

        allOrganizations = data || [];
        renderTable();
    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">
            Не удалось загрузить реестр организаций. Проверьте подключение к Supabase (js/supabase-config.js).
        </td></tr>`;
    }
}

async function renderTable() {
    const tbody = document.getElementById('registry-table-body');
    const resultsCount = document.getElementById('results-count');

    const searchTerm = document.getElementById('filter-search').value.trim().toLowerCase();
    const categoryFilter = document.getElementById('filter-category').value;
    const yearFilter = document.getElementById('filter-year').value;
    const sortOption = document.getElementById('filter-sort').value;

    let filtered = [...allOrganizations];

    // Фильтр по поиску (название, БИН, адрес)
    if (searchTerm) {
        filtered = filtered.filter(org =>
            org.name.toLowerCase().includes(searchTerm) ||
            org.bin.includes(searchTerm) ||
            org.address.toLowerCase().includes(searchTerm)
        );
    }

    // Фильтр по категории
    if (categoryFilter) {
        filtered = filtered.filter(org => org.category === categoryFilter);
    }

    // Фильтр по году финансирования — требует отдельного запроса
    if (yearFilter) {
        try {
            const { data, error } = await supabaseClient
                .from('funding')
                .select('organization_id, amount')
                .eq('year', yearFilter);

            if (error) throw error;

            const yearMap = {};
            data.forEach(row => {
                yearMap[row.organization_id] = (yearMap[row.organization_id] || 0) + Number(row.amount);
            });

            filtered = filtered
                .filter(org => yearMap.hasOwnProperty(org.id))
                .map(org => ({ ...org, year_funding: yearMap[org.id] }));
        } catch (err) {
            console.error('Ошибка фильтра по году:', err);
        }
    }

    // Сортировка
    const fundingKey = yearFilter ? 'year_funding' : 'total_funding';

    if (sortOption === 'name_asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    } else if (sortOption === 'funding_desc') {
        filtered.sort((a, b) => Number(b[fundingKey] || 0) - Number(a[fundingKey] || 0));
    } else if (sortOption === 'funding_asc') {
        filtered.sort((a, b) => Number(a[fundingKey] || 0) - Number(b[fundingKey] || 0));
    }

    resultsCount.textContent = `Найдено организаций: ${filtered.length}`;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">
            По заданным критериям организации не найдены.
        </td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((org, index) => `
        <tr onclick="window.location.href='organization.html?id=${org.id}'">
            <td>${index + 1}</td>
            <td>
                <i class="bi ${getCategoryIcon(org.category)} text-primary me-2"></i>
                <strong>${org.name}</strong>
            </td>
            <td><span class="badge-category">${org.category || '—'}</span></td>
            <td>${org.bin}</td>
            <td>${org.director}</td>
            <td>${formatCurrency(Number(org[fundingKey] || 0))}</td>
            <td>${getStatusBadge(org.status)}</td>
            <td class="text-end">
                <a href="organization.html?id=${org.id}" class="btn btn-sm btn-gov-outline" onclick="event.stopPropagation()">
                    <i class="bi bi-eye"></i>
                </a>
            </td>
        </tr>
    `).join('');
}

function resetFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-category').value = '';
    document.getElementById('filter-year').value = '';
    document.getElementById('filter-sort').value = 'name_asc';
    history.replaceState(null, '', window.location.pathname);
    renderTable();
}

import './fonts/ys-display/fonts.css';
import './style.css';

import { initData } from './data.js';
import { processFormData } from './lib/utils.js';
import { initFiltering } from './components/filtering.js';
import { initPagination } from './components/pagination.js';
import { initSearching } from './components/searching.js';
import { initSorting } from './components/sorting.js';
import { initTable } from './components/table.js';

const api = initData();
const table = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const applySearching = initSearching('search');
const { applyFiltering, updateIndexes } = initFiltering(table.filter.elements);
const { sortByDate, sortByTotal } = table.header.elements;
const applySorting = initSorting([sortByDate, sortByTotal]);
const { applyPagination, updatePagination } = initPagination(table.pagination.elements);
const { statusMessage, retryButton } = table.elements;
let requestNumber = 0;
let indexesLoaded = false;

async function render(action) {
    const request = ++requestNumber;
    const state = processFormData(new FormData(table.container));
    let query = applySearching({}, state);
    query = applyFiltering(query, state, action);
    query = applySorting(query, action);
    query = applyPagination(query, state, action);

    table.container.setAttribute('aria-busy', 'true');
    retryButton.hidden = true;

    try {
        const invalidField = table.container.querySelector('input:invalid');
        if (invalidField) {
            table.render([]);
            table.pagination.container.hidden = true;
            statusMessage.textContent = invalidField.title || invalidField.validationMessage;
            return;
        }
        if (!indexesLoaded) {
            const { sellers } = await api.getIndexes();
            if (request !== requestNumber) return;
            updateIndexes(sellers);
            indexesLoaded = true;
        }

        let records = await api.getRecords(query, action?.name === 'retry');
        if (request !== requestNumber) return;

        // Запрашиваем первую страницу, потому что после обновления данных посленей страницы уже может не быть.
        if (query.page > 1 && (query.page - 1) * query.limit >= records.total) {
            query = { ...query, page: 1 };
            records = await api.getRecords(query, true);
            if (request !== requestNumber) return;
        }

        table.render(records.items);
        updatePagination(records.total, query);
        table.pagination.container.hidden = false;
        statusMessage.textContent = '';
    } catch {
        if (request !== requestNumber) return;
        table.render([]);
        table.pagination.container.hidden = true;
        statusMessage.textContent = 'Could not load sales.';
        retryButton.hidden = false;
    } finally {
        if (request === requestNumber) {
            table.container.setAttribute('aria-busy', 'false');
        }
    }
}

document.querySelector('#app').append(table.container);
table.pagination.container.hidden = true;
render();

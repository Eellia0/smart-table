import { getPages } from '../lib/utils.js';

export function initPagination({ pages, fromRow, toRow, totalRows }) {
    const template = pages.firstElementChild;
    template.remove();
    let page = 1;
    let pageCount = 1;
    let previousCriteria;

    function applyPagination(query, state, action) {
        const limit = Number(state.rowsPerPage);
        const criteria = new URLSearchParams({ ...query, limit }).toString();
        if (previousCriteria !== criteria || action?.name === 'reset') {
            previousCriteria = criteria;
            pageCount = 1;
            page = 1;
        }

        switch (action?.name) {
            case 'page': page = Number(action.value); break;
            case 'first': page = 1; break;
            case 'prev': page--; break;
            case 'next': page++; break;
            case 'last': page = pageCount; break;
        }
        page = Math.max(1, Math.min(page, pageCount));
        return { ...query, limit, page };
    }

    function updatePagination(total, query) {
        pageCount = Math.ceil(total / query.limit);
        page = query.page;
        const buttons = getPages(page, pageCount, 5).map(number => {
            const label = template.cloneNode(true);
            const input = label.querySelector('input');
            input.value = number;
            input.checked = number === page;
            label.querySelector('span').textContent = number;
            label.setAttribute('aria-label', `Go to page ${number}`);
            return label;
        });
        pages.replaceChildren(...buttons);
        fromRow.textContent = total ? (page - 1) * query.limit + 1 : 0;
        toRow.textContent = Math.min(page * query.limit, total);
        totalRows.textContent = total;
    }

    return { applyPagination, updatePagination };
}

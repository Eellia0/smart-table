const baseUrl = 'https://webinars.webdev.education-services.ru/sp7-api';

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }
    return response.json();
}

export function initData(apiUrl = baseUrl) {
    let indexesPromise;
    let lastQuery;
    let recordsPromise;

    function getIndexes() {
        if (!indexesPromise) {
            indexesPromise = Promise.all([
                fetchJson(`${apiUrl}/sellers`),
                fetchJson(`${apiUrl}/customers`)
            ]).then(([sellers, customers]) => ({ sellers, customers })).catch(error => {
                indexesPromise = undefined;
                throw error;
            });
        }
        return indexesPromise;
    }

    async function fetchRecords(queryString) {
        const { sellers, customers } = await getIndexes();
        const { items, total } = await fetchJson(`${apiUrl}/records?${queryString}`);
        const rows = items.map(record => ({
            id: record.receipt_id,
            date: record.date,
            seller: sellers[record.seller_id],
            customer: customers[record.customer_id],
            total: record.total_amount
        }));
        return { items: rows, total };
    }

    async function getRecords(query, refresh = false) {
        const queryString = new URLSearchParams(query).toString();
        if (queryString !== lastQuery || refresh) {
            lastQuery = queryString;
            recordsPromise = fetchRecords(queryString);
        }

        const pendingRecords = recordsPromise;
        try {
            return await pendingRecords;
        } catch (error) {
            if (pendingRecords === recordsPromise) lastQuery = undefined;
            throw error;
        }
    }

    return { getIndexes, getRecords };
}

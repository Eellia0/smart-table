export function initFiltering(elements) {
    function updateIndexes(sellers) {
        const options = Object.values(sellers).map(name => new Option(name, name));
        elements.searchBySeller.append(...options);
    }

    function applyFiltering(query, state, action) {
        if (action?.name === 'clear') {
            const field = action.dataset.field;
            action.form.elements.namedItem(field).value = '';
            state[field] = '';
        }

        const { totalFrom, totalTo } = elements;
        const reversedRange = totalFrom.valueAsNumber > totalTo.valueAsNumber;
        totalTo.setCustomValidity(reversedRange ? 'Maximum total must be at least the minimum total.' : '');

        const filters = {};
        for (const { name } of Object.values(elements)) {
            const value = state[name]?.trim();
            if (value) {
                filters[`filter[${name}]`] = value;
            }
        }
        if (state.date) {
            const [year, month = '', day = ''] = state.date.split('-');
            filters['filter[date]'] = [year.padEnd(4, '*'), month.padEnd(2, '*'), day.padEnd(2, '*')].join('-');
        }
        return { ...query, ...filters };
    }

    return { applyFiltering, updateIndexes };
}

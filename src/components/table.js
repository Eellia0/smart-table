import { cloneTemplate } from '../lib/utils.js';

export function initTable({ tableTemplate, rowTemplate, before, after }, onAction) {
    const root = cloneTemplate(tableTemplate);

    function createSection(name) {
        root[name] = cloneTemplate(name);
        return root[name].container;
    }

    root.container.prepend(...before.map(createSection));
    root.container.append(...after.map(createSection));

    root.container.addEventListener('change', event => onAction(event.target));
    root.container.addEventListener('reset', () => setTimeout(() => onAction({ name: 'reset' }), 0));
    root.container.addEventListener('submit', event => {
        event.preventDefault();
        onAction(event.submitter);
    });

    function render(data) {
        const rows = data.map(item => {
            const row = cloneTemplate(rowTemplate);
            for (const [field, cell] of Object.entries(row.elements)) {
                cell.textContent = item[field] ?? '';
            }
            return row.container;
        });
        root.elements.rows.replaceChildren(...rows);
    }

    return { ...root, render };
}

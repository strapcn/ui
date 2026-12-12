import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

export default class DataTable extends BaseComponent {
  static get NAME() {
    return 'strapcn-data-table';
  }

  constructor(element) {
    super(element);
    this.table = element.querySelector('table');
    this.filter = element.querySelector('[data-table-filter]');
    this.status = element.querySelector('[data-table-status]');
    this.empty = element.querySelector('[data-table-empty]');
    if (!this.table?.tBodies.length) return;
    EventHandler.on(element, 'input' + this.constructor.EVENT_KEY, '[data-table-filter]', () => this.refresh());
    EventHandler.on(element, 'click' + this.constructor.EVENT_KEY, 'thead button[data-sort]', (event) =>
      this.sort(event.delegateTarget.closest('th'))
    );
    this.refresh();
  }

  rows() {
    return [...this.table.tBodies[0].rows].filter((row) => row !== this.empty);
  }

  refresh() {
    const query = this.filter?.value.trim().toLocaleLowerCase() ?? '';
    let visible = 0;
    for (const row of this.rows()) {
      row.hidden = !row.textContent.toLocaleLowerCase().includes(query);
      if (!row.hidden) visible++;
    }
    if (this.empty) this.empty.hidden = visible !== 0;
    if (this.status) this.status.textContent = visible + (visible === 1 ? ' row shown.' : ' rows shown.');
  }

  sort(header) {
    if (!header || header.closest('table') !== this.table) return;
    const ascending = header.getAttribute('aria-sort') !== 'ascending';
    const collator = new Intl.Collator(this._element.closest('[lang]')?.lang || undefined, {
      numeric: true,
      sensitivity: 'base'
    });
    const cellText = (row) => row.cells[header.cellIndex]?.textContent.trim() ?? '';
    const sorted = this.rows().sort(
      (left, right) => collator.compare(cellText(left), cellText(right)) * (ascending ? 1 : -1)
    );
    const body = this.table.tBodies[0];
    for (const row of sorted) body.insertBefore(row, this.empty);
    for (const cell of this.table.tHead.querySelectorAll('th[aria-sort]')) {
      cell.setAttribute('aria-sort', cell === header ? (ascending ? 'ascending' : 'descending') : 'none');
      const marker = cell.querySelector('[data-sort-indicator]');
      if (marker) marker.textContent = cell === header ? (ascending ? '↑' : '↓') : '↕';
    }
    this.refresh();
  }
}

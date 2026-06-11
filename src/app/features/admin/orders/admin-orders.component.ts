import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
} from "@angular/core";
import { CommonModule, TitleCasePipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { OrderStore } from "../../../core/stores/order.store";
import { Order } from "../../../core/models/order.model";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, TitleCasePipe],
  template: `
    <div class="orders-layout" [class.panel-open]="store.selectedOrderId()">
      <!-- Main card -->
      <div class="card orders-card">
        <div
          class="toolbar"
          style="justify-content:space-between;align-items:center;"
        >
          <h2 style="margin:0;">Orders</h2>
        </div>

        <!-- Filters -->
        <div class="toolbar filters-row">
          <div class="status-tabs">
            <button
              *ngFor="let s of statusOptions"
              class="tab-btn"
              [class.active]="store.filters().status === s"
              (click)="store.setFilter('status', s)"
              type="button"
            >
              {{ s | titlecase }}
            </button>
          </div>

          <div class="date-range">
            <label class="date-label"
              >From
              <input
                class="input"
                type="date"
                [ngModel]="store.filters().dateFrom"
                (ngModelChange)="store.setFilter('dateFrom', $event)"
              />
            </label>
            <label class="date-label"
              >To
              <input
                class="input"
                type="date"
                [ngModel]="store.filters().dateTo"
                (ngModelChange)="store.setFilter('dateTo', $event)"
              />
            </label>
            <button
              class="btn ghost"
              type="button"
              *ngIf="store.filters().dateFrom || store.filters().dateTo"
              (click)="clearDates()"
            >
              Clear
            </button>
          </div>
        </div>

        <!-- Table -->
        <table class="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr
              *ngFor="let order of store.filteredOrders()"
              class="order-row"
              [class.selected]="store.selectedOrderId() === order.id"
              (click)="store.selectOrder(order.id)"
            >
              <td>#{{ order.id }}</td>
              <td>{{ order.customer }}</td>
              <td>{{ order.total | currency: "USD" }}</td>
              <td>
                <span class="badge" [class]="'badge badge--' + order.status">
                  {{ order.status | titlecase }}
                </span>
              </td>
              <td>{{ order.date | date: "mediumDate" }}</td>
            </tr>
            <tr *ngIf="!store.filteredOrders().length">
              <td
                colspan="5"
                style="text-align:center;padding:32px;color:var(--text-muted);"
              >
                No orders match the current filters.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Detail side panel -->
      <aside class="detail-panel" *ngIf="store.selectedOrder() as order">
        <div class="panel-header">
          <div>
            <p class="panel-eyebrow">Order #{{ order.id }}</p>
            <h3 class="panel-title">{{ order.customer }}</h3>
          </div>
          <button
            class="btn ghost icon-btn"
            type="button"
            (click)="store.closePanel()"
          >
            ✕
          </button>
        </div>

        <div class="panel-section">
          <label class="field-label">Status</label>
          <select
            class="select"
            [ngModel]="order.status"
            (ngModelChange)="store.updateStatus(order.id, $event)"
          >
            <option *ngFor="let s of orderStatuses" [value]="s">
              {{ s | titlecase }}
            </option>
          </select>
        </div>

        <div class="panel-section">
          <label class="field-label">Date</label>
          <p class="panel-value">{{ order.date | date: "longDate" }}</p>
        </div>

        <div class="panel-section">
          <label class="field-label">Line Items</label>
          <table class="table items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align:right;">Qty</th>
                <th style="text-align:right;">Unit Price</th>
                <th style="text-align:right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of order.products">
                <td>{{ item.title }}</td>
                <td style="text-align:right;">{{ item.quantity }}</td>
                <td style="text-align:right;">
                  {{ item.price | currency: "USD" }}
                </td>
                <td style="text-align:right;">
                  {{ item.quantity * item.price | currency: "USD" }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="total-row">
                <td colspan="3" style="text-align:right;font-weight:600;">
                  Total
                </td>
                <td style="text-align:right;font-weight:700;">
                  {{ order.total | currency: "USD" }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </aside>
    </div>
  `,
  styles: `
    .orders-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      transition: grid-template-columns 0.3s ease;
    }
    .orders-layout.panel-open {
      grid-template-columns: 1fr 400px;
    }
    .orders-card {
      min-width: 0;
    }

    .filters-row {
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    .status-tabs {
      display: flex;
      gap: 4px;
    }
    .tab-btn {
      padding: 5px 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: transparent;
      cursor: pointer;
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--text-muted);
      transition:
        background 0.15s,
        color 0.15s;
    }
    .tab-btn.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }

    .date-range {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .date-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    .order-row {
      cursor: pointer;
      transition: background 0.12s;
    }
    .order-row:hover {
      background: var(--surface-hover, #f8fafc);
    }
    .order-row.selected {
      background: var(--primary-subtle, #eff6ff);
    }

    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
    }
    .badge--pending {
      background: #fef3c7;
      color: #92400e;
    }
    .badge--paid {
      background: #dbeafe;
      color: #1e40af;
    }
    .badge--shipped {
      background: #ede9fe;
      color: #5b21b6;
    }
    .badge--delivered {
      background: #d1fae5;
      color: #065f46;
    }

    .detail-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      align-self: start;
      position: sticky;
      top: 24px;
      max-height: calc(100vh - 48px);
      overflow-y: auto;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .panel-eyebrow {
      margin: 0;
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .panel-title {
      margin: 4px 0 0;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .panel-section {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .panel-value {
      margin: 0;
      font-size: 0.95rem;
    }
    .icon-btn {
      padding: 4px 10px;
      font-size: 1rem;
    }

    .items-table {
      font-size: 0.85rem;
    }
    .total-row td {
      border-top: 2px solid var(--border);
      padding-top: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOrdersComponent {
  readonly store = inject(OrderStore);

  readonly statusOptions: Array<Order["status"] | "all"> = [
    "all",
    "pending",
    "paid",
    "shipped",
    "delivered",
  ];
  readonly orderStatuses: Array<Order["status"]> = [
    "pending",
    "paid",
    "shipped",
    "delivered",
  ];

  clearDates(): void {
    this.store.setFilter("dateFrom", "");
    this.store.setFilter("dateTo", "");
  }

  @HostListener("document:keydown.escape")
  onEsc(): void {
    this.store.closePanel();
  }
}

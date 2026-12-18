import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class Pagination {
  @Input() totalItems = 0;
  @Input() itemsPerPage = 9;
  @Input() maxSize = 10;
  @Input() currentPage = 1;

  @Output() pageChanged = new EventEmitter<number>();

  get totalPages(): number {
    if (this.totalItems <= 0 || this.itemsPerPage <= 0) {
      return 0;
    }
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get pages(): number[] {
    const total = this.totalPages;
    if (total <= 0) {
      return [];
    }

    const max = Math.max(1, this.maxSize);
    const safePage = Math.min(Math.max(1, this.currentPage), total);
    const start = Math.max(
      1,
      Math.min(safePage - Math.floor(max / 2), total - max + 1),
    );

    return Array.from({ length: Math.min(max, total) }, (_, i) => start + i);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;

    this.currentPage = page;
    this.pageChanged.emit(page);
  }
}

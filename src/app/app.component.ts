import { Component, inject } from '@angular/core';
import { BusSeatService } from './bus-seat.service';
import {
  LEGEND_ITEMS,
  SEAT_VISUAL_MAP,
  Seat,
  SeatVisualConfig,
  getSeatStatus,
} from './seat.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly seatService = inject(BusSeatService);
  protected readonly legendItems = LEGEND_ITEMS;

  getSeatVisual(seat: Seat): SeatVisualConfig {
    return SEAT_VISUAL_MAP[getSeatStatus(seat.bookedBy)];
  }

  onSeatClick(seatNo: number): void {
    this.seatService.toggleSeat(seatNo);
  }

  formatSeatNo(seatNo: number): string {
    return seatNo < 10 ? `0${seatNo}` : `${seatNo}`;
  }
}

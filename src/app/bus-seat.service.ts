import { Injectable, computed, signal } from '@angular/core';
import {
  FULL_BUS_THRESHOLD,
  OccupancyZone,
  Seat,
  TOTAL_SEATS,
  createInitialSeats,
} from './seat.model';

@Injectable({
  providedIn: 'root',
})
export class BusSeatService {
  private readonly seatsSignal = signal<Seat[]>(createInitialSeats());
  private readonly bannerMessageSignal = signal<string | null>(null);
  private readonly toastMessageSignal = signal<string | null>(null);
  private readonly lockedSeats = new Set<number>();
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly seats = this.seatsSignal.asReadonly();
  readonly bannerMessage = this.bannerMessageSignal.asReadonly();
  readonly toastMessage = this.toastMessageSignal.asReadonly();

  readonly totalSeats = TOTAL_SEATS;

  readonly bookedCount = computed(
    () => this.seatsSignal().filter((seat) => seat.bookedBy !== null).length
  );

  readonly occupancyPercent = computed(() =>
    Number(((this.bookedCount() / this.totalSeats) * 100).toFixed(1))
  );

  readonly occupancyZone = computed<OccupancyZone>(() => {
    const percent = this.occupancyPercent();
    if (percent <= 60) return 'GREEN';
    if (percent <= 90) return 'YELLOW';
    return 'RED';
  });

  readonly mySeats = computed(() =>
    this.seatsSignal()
      .filter((seat) => seat.bookedBy === 'ME')
      .map((seat) => seat.seatNo)
  );

  readonly seatRows = computed(() => {
    const list = this.seatsSignal();
    const rows: Seat[][] = [];
    for (let i = 0; i < list.length; i += 8) {
      rows.push(list.slice(i, i + 8));
    }
    return rows;
  });

  toggleSeat(seatNo: number): void {
    if (this.lockedSeats.has(seatNo)) {
      return;
    }

    const currentSeats = this.seatsSignal();
    const target = currentSeats.find((s) => s.seatNo === seatNo);
    if (!target) {
      return;
    }

    if (target.bookedBy === 'OTHER') {
      this.showToast(`Seat ${seatNo} is unavailable.`);
      return;
    }

    this.lockedSeats.add(seatNo);

    if (target.bookedBy === 'ME') {
      this.seatsSignal.update((seats) =>
        seats.map((s) => (s.seatNo === seatNo ? { ...s, bookedBy: null } : s))
      );
      this.bannerMessageSignal.set(null);
      this.releaseLock(seatNo);
      return;
    }

    const nextOccupancyPercent = ((this.bookedCount() + 1) / this.totalSeats) * 100;
    if (nextOccupancyPercent > FULL_BUS_THRESHOLD) {
      this.bannerMessageSignal.set(
        'This bus is full. Please book a seat on an alternative bus.'
      );
      this.releaseLock(seatNo);
      return;
    }

    this.seatsSignal.update((seats) =>
      seats.map((s) => (s.seatNo === seatNo ? { ...s, bookedBy: 'ME' } : s))
    );
    this.releaseLock(seatNo);
  }

  cancelMySeat(seatNo: number): void {
    this.seatsSignal.update((seats) =>
      seats.map((s) =>
        s.seatNo === seatNo && s.bookedBy === 'ME' ? { ...s, bookedBy: null } : s
      )
    );
    if (this.occupancyPercent() <= FULL_BUS_THRESHOLD) {
      this.bannerMessageSignal.set(null);
    }
  }

  clearAllMySeats(): void {
    this.seatsSignal.update((seats) =>
      seats.map((s) => (s.bookedBy === 'ME' ? { ...s, bookedBy: null } : s))
    );
    this.bannerMessageSignal.set(null);
  }

  dismissBanner(): void {
    this.bannerMessageSignal.set(null);
  }

  private showToast(message: string): void {
    this.toastMessageSignal.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessageSignal.set(null);
    }, 2200);
  }

  private releaseLock(seatNo: number): void {
    setTimeout(() => {
      this.lockedSeats.delete(seatNo);
    }, 250);
  }
}

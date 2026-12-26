export type SeatOwner = 'ME' | 'OTHER' | null;
export type SeatStatus = 'FREE' | 'MINE' | 'OTHER';
export type OccupancyZone = 'GREEN' | 'YELLOW' | 'RED';

export interface Seat {
  seatNo: number;
  bookedBy: SeatOwner;
}

export interface SeatVisualConfig {
  status: SeatStatus;
  label: string;
  symbol: string;
  cssClass: string;
}

export const TOTAL_SEATS = 40;
export const FULL_BUS_THRESHOLD = 99.5;
export const PREBOOKED_SEATS = [3, 7, 8, 12, 15, 19, 22, 26, 30, 31, 34];

export const SEAT_VISUAL_MAP: Record<SeatStatus, SeatVisualConfig> = {
  FREE: {
    status: 'FREE',
    label: 'Available',
    symbol: '○',
    cssClass: 'seat-free',
  },
  MINE: {
    status: 'MINE',
    label: 'Selected by me',
    symbol: '✓',
    cssClass: 'seat-mine',
  },
  OTHER: {
    status: 'OTHER',
    label: 'Booked by others',
    symbol: '✕',
    cssClass: 'seat-other',
  },
};

export const LEGEND_ITEMS: SeatVisualConfig[] = Object.values(SEAT_VISUAL_MAP);

export function createInitialSeats(): Seat[] {
  return Array.from({ length: TOTAL_SEATS }, (_, i) => ({
    seatNo: i + 1,
    bookedBy: PREBOOKED_SEATS.includes(i + 1) ? 'OTHER' : null,
  }));
}

export function getSeatStatus(bookedBy: SeatOwner): SeatStatus {
  if (bookedBy === 'ME') return 'MINE';
  if (bookedBy === 'OTHER') return 'OTHER';
  return 'FREE';
}

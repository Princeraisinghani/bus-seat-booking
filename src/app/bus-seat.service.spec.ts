import { BusSeatService } from './bus-seat.service';

describe('BusSeatService', () => {
  let service: BusSeatService;

  beforeEach(() => {
    jasmine.clock().install();
    service = new BusSeatService();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('initializes with 11 pre-booked seats in GREEN zone', () => {
    expect(service.bookedCount()).toBe(11);
    expect(service.occupancyPercent()).toBe(27.5);
    expect(service.occupancyZone()).toBe('GREEN');
    expect(service.seatRows().length).toBe(5);
    expect(service.seatRows()[0].length).toBe(8);
  });

  it('handles 60% and 90% boundary values consistently', () => {
    const freeSeats = service
      .seats()
      .filter((s) => s.bookedBy === null)
      .map((s) => s.seatNo);

    for (let i = 0; i < 13; i++) {
      service.toggleSeat(freeSeats[i]);
    }
    expect(service.bookedCount()).toBe(24);
    expect(service.occupancyPercent()).toBe(60);
    expect(service.occupancyZone()).toBe('GREEN');

    service.toggleSeat(freeSeats[13]);
    expect(service.bookedCount()).toBe(25);
    expect(service.occupancyPercent()).toBe(62.5);
    expect(service.occupancyZone()).toBe('YELLOW');

    for (let i = 14; i < 25; i++) {
      service.toggleSeat(freeSeats[i]);
    }
    expect(service.bookedCount()).toBe(36);
    expect(service.occupancyPercent()).toBe(90);
    expect(service.occupancyZone()).toBe('YELLOW');

    service.toggleSeat(freeSeats[25]);
    expect(service.bookedCount()).toBe(37);
    expect(service.occupancyPercent()).toBe(92.5);
    expect(service.occupancyZone()).toBe('RED');
  });

  it('blocks the 40th seat and clears banner when cancelling a seat', () => {
    const freeSeats = service
      .seats()
      .filter((s) => s.bookedBy === null)
      .map((s) => s.seatNo);

    for (let i = 0; i < 28; i++) {
      service.toggleSeat(freeSeats[i]);
    }
    expect(service.bookedCount()).toBe(39);

    const lastSeat = freeSeats[28];
    service.toggleSeat(lastSeat);
    expect(service.bookedCount()).toBe(39);
    expect(service.bannerMessage()).toBe(
      'This bus is full. Please book a seat on an alternative bus.'
    );

    service.cancelMySeat(freeSeats[0]);
    expect(service.bookedCount()).toBe(38);
    expect(service.bannerMessage()).toBeNull();
  });

  it('guards against rapid double-clicks on the same seat', () => {
    service.toggleSeat(1);
    service.toggleSeat(1);
    expect(service.mySeats()).toContain(1);
    expect(service.bookedCount()).toBe(12);

    jasmine.clock().tick(300);
    service.toggleSeat(1);
    expect(service.mySeats()).not.toContain(1);
    expect(service.bookedCount()).toBe(11);
  });

  it('shows a temporary toast when clicking a seat booked by OTHER', () => {
    service.toggleSeat(3);
    expect(service.toastMessage()).toBe('Seat 3 is unavailable.');
    expect(service.bookedCount()).toBe(11);

    jasmine.clock().tick(2200);
    expect(service.toastMessage()).toBeNull();
  });
});

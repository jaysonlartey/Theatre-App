export interface Seat {
  seatMapId: number;
  seatNum: number;
  price: number;
  availability: boolean;
}
export interface SeatMapArray {
    seatMapId: number; // for when multiple seat maps are implemented
    seats: SeatVisual[];
}
export interface SeatVisual {
    id: number;
    x: number;
    y: number;
    salable: boolean; // if seat is clickable or not(availability)
    note: string;
    title: string;
    price: number;
}
export interface MovedSeat {
  item: SeatVisual;
}
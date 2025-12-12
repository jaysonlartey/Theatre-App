declare module '@alisaitteke/seatmap-canvas-react' {
  import * as React from 'react';
  import { Component } from 'react';
  interface SeatmapProps {
    className?: string;
    blocks?: any;
    config?: any;
    seatClick?: (seat: any) => void;
    seatMove?: (seat: any, newX: number, newY: number) => void;
  }

  class Seatmap extends Component<SeatmapProps>{
    private seatMap;
    private mountSeatmap;
    private containerRef;
    private config;
    private blocks;
    private seatClick;
    private className;
    private zoomManager;
    constructor(props: any);
    getSelectedSeats(): any;
    replaceData(blocks: any): void;
    zoomToVenue(): void;
    componentDidMount(): void;
    render(): React.JSX.Element;
  }

  export { Seatmap };
}

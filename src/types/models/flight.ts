// 定義機上餐類型
export type MealType = "包含" | "不含";

// 定義航班類型
export type FlightType = "單程" | "來回";

// 定義航班資訊
export interface Flight {
  id: string;
  type: FlightType;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  baggageAllowance: string;
  mealType: MealType;
  price: number;
  returnFlightId?: string;
  returnFlight?: Omit<Flight, "id" | "returnFlightId" | "returnFlight">;
}

// 定義航班資訊面板的 Props
export interface FlightInfoPanelProps {
  flights: Flight[];
  onAddFlight: (flight: Flight) => void;
  onUpdateFlight: (flight: Flight) => void;
  onDeleteFlight: (flightId: string) => void;
}

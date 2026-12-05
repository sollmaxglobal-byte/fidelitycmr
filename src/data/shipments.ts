export const SHIPMENT_STATUSES = [
  "Order Confirmed",
  "Picked by Courier",
  "On The Way",
  "Custom Hold",
  "Delivered",
] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export type Place = {
  label: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
};

export type TrackingEvent = {
  id: string;
  status: ShipmentStatus;
  location: string;
  comment: string;
  at: string;
};

export type Shipment = {
  trackingNumber: string;
  status: ShipmentStatus;
  mode: string;
  weightKg: number;
  pieces: number;
  dimensions: string;
  shippedAt: string;
  pickupAt: string;
  expectedAt: string;
  updatedAt: string;
  origin: Place;
  current: Place;
  destination: Place;
  sender: { name: string; address: string; phone: string };
  recipient: { name: string; address: string; phone: string; email?: string };
  dutyFee: number;
  dutyPaid: boolean;
  /** Shipping fee set by the operations team; 0 means not quoted yet. */
  feeAmount: number;
  feeNote: string;
  events: TrackingEvent[];
};

const places = {
  cairo: { label: "Cairo, Egypt", city: "Cairo", country: "Egypt", lat: 30.0444, lng: 31.2357 },
  newYork: {
    label: "New York, USA",
    city: "New York",
    country: "USA",
    lat: 40.7128,
    lng: -74.006,
  },
  lagos: { label: "Lagos, Nigeria", city: "Lagos", country: "Nigeria", lat: 6.5244, lng: 3.3792 },
  dakar: {
    label: "Dakar, Senegal",
    city: "Dakar",
    country: "Senegal",
    lat: 14.7167,
    lng: -17.4677,
  },
  london: {
    label: "London, United Kingdom",
    city: "London",
    country: "United Kingdom",
    lat: 51.5074,
    lng: -0.1278,
  },
  dubai: {
    label: "Dubai, United Arab Emirates",
    city: "Dubai",
    country: "United Arab Emirates",
    lat: 25.2048,
    lng: 55.2708,
  },
  toronto: {
    label: "Toronto, Canada",
    city: "Toronto",
    country: "Canada",
    lat: 43.6532,
    lng: -79.3832,
  },
} satisfies Record<string, Place>;

/** Logistics hubs the operations console can route a shipment through. */
export const SHIPPY_HUBS: Place[] = Object.values(places);

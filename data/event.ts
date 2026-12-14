import type { TransferZoneId } from "@/lib/i18n/types";

export const CELEBRANT_NAME = "Catherine";

// Friday, March 26, 2027 — 17:30 EET (UTC+2; Greece switches to EEST on Sunday March 28, 2027)
export const EVENT_REVEAL_ISO = "2027-03-26T17:30:00+02:00";
export const EVENT_ARRIVAL_TIME = "16:00";
export const EVENT_REVEAL_TIME = "17:30";
export const EVENT_DATE_ISO = "2027-03-26";
export const INDEPENDENCE_DAY_ISO = "2027-03-25";

export const ORION_COORDS = {
  lat: 37.8048,
  lng: 23.9985,
};

export const ORION_GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=37.8048,23.9985";
export const ORION_APPLE_MAPS_URL =
  "https://maps.apple.com/?ll=37.8048,23.9985&q=Orion%20Estate%20Keratea";

export interface MapNode {
  id: TransferZoneId | "orion" | "sounion";
  x: number; // SVG viewBox 0..800
  y: number; // SVG viewBox 0..500
  lat: number;
  lng: number;
  driveMinutes?: number;
}

export const ATTICA_MAP_NODES: Record<string, MapNode> = {
  syntagma: {
    id: "central_athens",
    x: 205,
    y: 120,
    lat: 37.9755,
    lng: 23.7348,
    driveMinutes: 45,
  },
  riviera: {
    id: "riviera_coast",
    x: 265,
    y: 265,
    lat: 37.8629,
    lng: 23.758,
    driveMinutes: 30,
  },
  airport: {
    id: "airport",
    x: 455,
    y: 155,
    lat: 37.9364,
    lng: 23.9445,
    driveMinutes: 25,
  },
  orion: {
    id: "orion",
    x: 525,
    y: 305,
    lat: 37.8048,
    lng: 23.9985,
  },
  sounion: {
    id: "sounion",
    x: 530,
    y: 435,
    lat: 37.6502,
    lng: 24.0246,
    driveMinutes: 25,
  },
};

export const TRANSFER_ZONES: TransferZoneId[] = [
  "airport",
  "riviera_coast",
  "central_athens",
];

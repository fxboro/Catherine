import type { ActivityId, ActivityRegionId } from "@/lib/i18n/types";

export interface CuratedActivity {
  id: ActivityId;
  region: ActivityRegionId;
  image: string;
  timeSlot: "morning" | "afternoon" | "evening";
  durationHours: number;
  isMarch25Sensitive?: boolean;
}

export const ACTIVITY_REGIONS: ActivityRegionId[] = [
  "sounion-riviera",
  "historic-athens",
  "saronic-islands",
  "gastronomy-wine",
];

export const CURATED_ACTIVITIES: CuratedActivity[] = [
  {
    id: "poseidon-sunset",
    region: "sounion-riviera",
    image: "/images/sounion-riviera.jpg",
    timeSlot: "evening",
    durationHours: 3,
  },
  {
    id: "vouliagmeni-lake",
    region: "sounion-riviera",
    image: "/images/athens-riviera-hotel.jpg",
    timeSlot: "morning",
    durationHours: 2.5,
  },
  {
    id: "riviera-coastal-drive",
    region: "sounion-riviera",
    image: "/images/sounion-riviera.jpg",
    timeSlot: "afternoon",
    durationHours: 3,
  },
  {
    id: "acropolis-dawn",
    region: "historic-athens",
    image: "/images/acropolis-spring.jpg",
    timeSlot: "morning",
    durationHours: 3,
    isMarch25Sensitive: true,
  },
  {
    id: "plaka-anafiotika",
    region: "historic-athens",
    image: "/images/acropolis-spring.jpg",
    timeSlot: "afternoon",
    durationHours: 2.5,
    isMarch25Sensitive: true,
  },
  {
    id: "benaki-museum",
    region: "historic-athens",
    image: "/images/acropolis-spring.jpg",
    timeSlot: "afternoon",
    durationHours: 2,
    isMarch25Sensitive: true,
  },
  {
    id: "hydra-escape",
    region: "saronic-islands",
    image: "/images/saronic-hydra.jpg",
    timeSlot: "morning",
    durationHours: 8,
  },
  {
    id: "aegina-pistachio",
    region: "saronic-islands",
    image: "/images/saronic-hydra.jpg",
    timeSlot: "morning",
    durationHours: 6,
  },
  {
    id: "spetses-pine-harbor",
    region: "saronic-islands",
    image: "/images/saronic-hydra.jpg",
    timeSlot: "morning",
    durationHours: 8,
  },
  {
    id: "mesogaia-wineries",
    region: "gastronomy-wine",
    image: "/images/attica-wine-gastronomy.jpg",
    timeSlot: "afternoon",
    durationHours: 3,
  },
  {
    id: "athens-food-walk",
    region: "gastronomy-wine",
    image: "/images/attica-wine-gastronomy.jpg",
    timeSlot: "morning",
    durationHours: 3.5,
    isMarch25Sensitive: true,
  },
  {
    id: "varvakios-olive-tasting",
    region: "gastronomy-wine",
    image: "/images/attica-wine-gastronomy.jpg",
    timeSlot: "afternoon",
    durationHours: 2,
  },
];

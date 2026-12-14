export interface ShowcaseHotel {
  id: string;
  name: string;
  zone: "athens_riviera" | "central_athens";
  areaLabel: string;
  address?: string;
  stars: number;
  driveMinutesToOrion: number;
  distanceKm: number;
  indicativeRatehawkEur: number;
  indicativeBookingEur: number;
  image: string;
  highlights: {
    en: string;
    de: string;
    fr: string;
  };
}

export const SHOWCASE_HOTELS: ShowcaseHotel[] = [
  {
    id: "cape-sounio-grecotel",
    name: "Cape Sounio Grecotel Boutique Resort",
    zone: "athens_riviera",
    areaLabel: "Sounio / Keratea Coast",
    stars: 5,
    driveMinutesToOrion: 20,
    distanceKm: 18,
    indicativeRatehawkEur: 245,
    indicativeBookingEur: 312,
    image: "/images/sounion-riviera.jpg",
    highlights: {
      en: "Terraced pine-grove bungalows facing the Temple of Poseidon; closest luxury sanctuary to Orion Estate.",
      de: "Terrassierte Bungalows im Pinienhain mit Blick auf den Poseidontempel; nächstgelegenes Luxusrefugium zum Orion Estate.",
      fr: "Bungalows en terrasses dans une pinède face au temple de Poséidon ; le refuge le plus proche d'Orion Estate.",
    },
  },
  {
    id: "vincci-evereden",
    name: "Vincci EverEden Beach Resort",
    zone: "athens_riviera",
    areaLabel: "Anavyssos Riviera",
    stars: 4,
    driveMinutesToOrion: 18,
    distanceKm: 16,
    indicativeRatehawkEur: 148,
    indicativeBookingEur: 189,
    image: "/images/athens-riviera-hotel.jpg",
    highlights: {
      en: "Private cove, pine hills, and easy 18-minute coastal drive straight to Keratea.",
      de: "Eigene Bucht, Pinienhügel und nur 18 Minuten Küstenfahrt bis Keratea.",
      fr: "Crique privée, collines de pins et accès direct en 18 minutes jusqu'à Keratea.",
    },
  },
  {
    id: "the-margi-vouliagmeni",
    name: "The Margi Vouliagmeni",
    zone: "athens_riviera",
    areaLabel: "Vouliagmeni Peninsula",
    stars: 5,
    driveMinutesToOrion: 28,
    distanceKm: 26,
    indicativeRatehawkEur: 268,
    indicativeBookingEur: 339,
    image: "/images/athens-riviera-hotel.jpg",
    highlights: {
      en: "Boutique Mediterranean elegance steps from Vouliagmeni's thermal lake and marina.",
      de: "Boutique-Eleganz nur wenige Schritte vom Thermalsee und Yachthafen in Vouliagmeni.",
      fr: "Élégance méditerranéenne à deux pas du lac thermal et de la marina de Vouliagmeni.",
    },
  },
  {
    id: "athenarum-portus",
    name: "Athenarum Portus Life & Style Hotel",
    zone: "athens_riviera",
    areaLabel: "Piraeus Port & Riviera Gateway",
    address: "Leocharous 30, Piraeus 185 31, Athens",
    stars: 4,
    driveMinutesToOrion: 45,
    distanceKm: 44,
    indicativeRatehawkEur: 136,
    indicativeBookingEur: 175,
    image: "/images/saronic-hydra.jpg",
    highlights: {
      en: "Contemporary 4-star boutique base right by Piraeus harbor—ideal if you plan a Saronic Islands ferry trip to Hydra or Aegina alongside the Riviera.",
      de: "Modernes 4-Sterne-Boutique-Hotel direkt am Hafen von Piräus — ideal für Tagesausflüge mit der Fähre nach Hydra oder Ägina sowie an die Riviera.",
      fr: "Hôtel boutique 4 étoiles contemporain près du port du Pirée — idéal pour rejoindre les ferries vers Hydra ou Égine tout en longeant la Riviera.",
    },
  },
  {
    id: "electra-metropolis-athens",
    name: "Electra Metropolis Athens",
    zone: "central_athens",
    areaLabel: "Syntagma / Plaka Edge",
    stars: 5,
    driveMinutesToOrion: 45,
    distanceKm: 41,
    indicativeRatehawkEur: 218,
    indicativeBookingEur: 279,
    image: "/images/acropolis-spring.jpg",
    highlights: {
      en: "Rooftop Acropolis dining and effortless 3-minute walk to our Syntagma guest shuttle.",
      de: "Dachterrasse mit Akropolis-Blick und nur 3 Gehminuten zu unserem Shuttle am Syntagma-Platz.",
      fr: "Table panoramique face à l'Acropole et à 3 minutes à pied de notre navette à Syntagma.",
    },
  },
  {
    id: "hotel-grande-bretagne",
    name: "Hotel Grande Bretagne, a Luxury Collection Hotel",
    zone: "central_athens",
    areaLabel: "Syntagma Square",
    stars: 5,
    driveMinutesToOrion: 45,
    distanceKm: 42,
    indicativeRatehawkEur: 385,
    indicativeBookingEur: 485,
    image: "/images/acropolis-spring.jpg",
    highlights: {
      en: "Athens' iconic neoclassical grand dame directly on Syntagma Square with historic winter garden.",
      de: "Athens berühmtes neoklassizistisches Grandhotel direkt am Syntagma-Platz.",
      fr: "L'emblématique palace néoclassique d'Athènes, directement sur la place Syntagma.",
    },
  },
  {
    id: "athens-was-design",
    name: "AthensWas Design Hotel",
    zone: "central_athens",
    areaLabel: "Dionysiou Areopagitou",
    stars: 5,
    driveMinutesToOrion: 45,
    distanceKm: 42,
    indicativeRatehawkEur: 210,
    indicativeBookingEur: 265,
    image: "/images/acropolis-spring.jpg",
    highlights: {
      en: "Modernist Greek marble suites along the pedestrian Acropolis promenade.",
      de: "Modernistische Suiten aus griechischem Marmor an der Fußgängerpromenade der Akropolis.",
      fr: "Suites modernistes en marbre grec sur la promenade piétonne de l'Acropole.",
    },
  },
  {
    id: "casual-kubic-athens",
    name: "Casual Kubic Athens Hotel by Casual Hoteles",
    zone: "central_athens",
    areaLabel: "Omonia • Central Athens",
    address: "26-28, Agiou Konstantinou Street, Athens • 304 m from Omonia",
    stars: 4,
    driveMinutesToOrion: 45,
    distanceKm: 43,
    indicativeRatehawkEur: 128,
    indicativeBookingEur: 164,
    image: "/images/acropolis-spring.jpg",
    highlights: {
      en: "Smart, design-forward 4-star hotel just 304 m from Omonia Square Metro with easy connection to our Central Athens shuttle.",
      de: "Modernes 4-Sterne-Designhotel nur 304 m vom Omonia-Platz mit schneller Metro-Anbindung an unseren Innenstadt-Shuttle.",
      fr: "Hôtel design 4 étoiles à seulement 304 m de la place Omonia, avec accès rapide en métro à notre navette du centre.",
    },
  },
  {
    id: "tins-athens",
    name: "Tins Athens",
    zone: "central_athens",
    areaLabel: "Omonia • Central Athens",
    address: "12 Aristotelous, Athens • 319 m from Omonia",
    stars: 4,
    driveMinutesToOrion: 45,
    distanceKm: 43,
    indicativeRatehawkEur: 118,
    indicativeBookingEur: 152,
    image: "/images/acropolis-spring.jpg",
    highlights: {
      en: "Stylish urban boutique rooms 319 m from Omonia Square, offering great central value near Athens' historic neighborhoods.",
      de: "Stilvolle urbane Boutique-Zimmer 319 m vom Omonia-Platz — starkes Preis-Leistungs-Verhältnis im Herzen Athens.",
      fr: "Chambres boutique élégantes à 319 m de la place Omonia, un excellent pied-à-terre central à Athènes.",
    },
  },
];

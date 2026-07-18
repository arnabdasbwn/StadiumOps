export type MetLifeLevelId = "plaza" | "100" | "200" | "300" | "parking";
export type MetLifePoiType = "gate" | "guest-services" | "food" | "accessibility" | "transport" | "parking" | "restroom" | "store";

export interface MetLifeLevel {
  id: MetLifeLevelId;
  name: string;
  image: string;
  description: string;
}

export interface MetLifePoi {
  id: string;
  name: string;
  type: MetLifePoiType;
  level: MetLifeLevelId;
  section?: string;
  x: number;
  y: number;
  operationalNote: string;
  volunteerAction: string;
}

export const metlifeLevels: MetLifeLevel[] = [
  {
    id: "plaza",
    name: "Plaza Level",
    image: "/maps/MetLife-Stadium-Plaza-Level-3-2-26-43215441dc.jpg",
    description: "Primary exterior entry and circulation level for major crowd control decisions."
  },
  {
    id: "100",
    name: "100 Concourse",
    image: "/maps/MetLife-Stadium-Map_Level-100-3-2-26.pdf-8a8319124c.jpg",
    description: "Lower concourse with guest services near Sections 124 and 149 and many food locations."
  },
  {
    id: "200",
    name: "200 Concourse",
    image: "/maps/MetLife-Stadium-Map_Level-200-3-2-26-140d982a62.png",
    description: "Mid-level concourse with guest services near Sections 227 and 249."
  },
  {
    id: "300",
    name: "300 Concourse",
    image: "/maps/MetLife-Stadium-Map_Level-300-3-2-26-4e54cfabd3.png",
    description: "Upper concourse with guest services near Sections 303, 324, 328 and 349."
  },
  {
    id: "parking",
    name: "Parking and Transit",
    image: "/maps/Giants-Parking-2025-e972e58c51.png",
    description: "Exterior parking and transit orientation for shuttle, bus, and rail movement."
  }
];

export const metlifePois: MetLifePoi[] = [
  {
    id: "gate-metlife",
    name: "MetLife Gate",
    type: "gate",
    level: "plaza",
    x: 62.6,
    y: 89.4,
    operationalNote: "Recommended exit for NJ TRANSIT rail access and Coach USA bus access toward Lot K.",
    volunteerAction: "Use for south-side mass-transit egress and bus guidance."
  },
  {
    id: "gate-verizon",
    name: "Verizon Gate",
    type: "gate",
    level: "plaza",
    x: 88.6,
    y: 83.2,
    operationalNote: "Recommended exit for NJ TRANSIT rail access. Elevators are available at this entrance.",
    volunteerAction: "Use for east-side rail egress and accessible elevator routing."
  },
  {
    id: "gate-hcltech",
    name: "HCLTech Entrance",
    type: "gate",
    level: "plaza",
    x: 88.2,
    y: 17.2,
    operationalNote: "Elevators and a Plaza Level sensory pod are available in the HCLTech elevator lobby.",
    volunteerAction: "Prioritize for accessibility support and sensory-inclusion requests."
  },
  {
    id: "gate-moodys",
    name: "Moody's Entrance",
    type: "gate",
    level: "plaza",
    x: 36.2,
    y: 82.7,
    operationalNote: "Elevators are available at this entrance; a sensory pod is available in the Moody's elevator lobby on the third floor.",
    volunteerAction: "Use for west-side accessible vertical circulation."
  },
  {
    id: "gate-amex",
    name: "AMEX Entrance",
    type: "gate",
    level: "plaza",
    x: 62.6,
    y: 13.5,
    operationalNote: "Public escalators are available at this entrance.",
    volunteerAction: "Use as a plaza-level routing option when elevator access is not required."
  },
  {
    id: "gs-124",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "100",
    section: "124",
    x: 80,
    y: 70,
    operationalNote: "Guest services location on the 100 Concourse.",
    volunteerAction: "Send fans here for accessibility help, re-seating questions, and assisted listening support."
  },
  {
    id: "gs-149",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "100",
    section: "149",
    x: 22,
    y: 25,
    operationalNote: "Guest services location on the 100 Concourse. TTY telephone is located near Section 149.",
    volunteerAction: "Use for communication assistance and general guest support."
  },
  {
    id: "gs-227",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "200",
    section: "227",
    x: 72,
    y: 78,
    operationalNote: "Guest services location on the 200 Concourse.",
    volunteerAction: "Direct mid-level fans here for assistance."
  },
  {
    id: "gs-249",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "200",
    section: "249",
    x: 24,
    y: 32,
    operationalNote: "Guest services location on the 200 Concourse.",
    volunteerAction: "Use for west-side mid-level guest support."
  },
  {
    id: "gs-303",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "300",
    section: "303",
    x: 48,
    y: 10,
    operationalNote: "Guest services location on the 300 Concourse.",
    volunteerAction: "Direct upper-level guests here from north concourse."
  },
  {
    id: "gs-324",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "300",
    section: "324",
    x: 82,
    y: 63,
    operationalNote: "Guest services location on the 300 Concourse.",
    volunteerAction: "Direct upper-level east-side guests here."
  },
  {
    id: "gs-328",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "300",
    section: "328",
    x: 68,
    y: 80,
    operationalNote: "Guest services location on the 300 Concourse.",
    volunteerAction: "Use for upper-level support and hearing-loop assistance."
  },
  {
    id: "gs-349",
    name: "Guest Services Booth",
    type: "guest-services",
    level: "300",
    section: "349",
    x: 16,
    y: 38,
    operationalNote: "Guest services location on the 300 Concourse.",
    volunteerAction: "Direct upper-level west-side guests here."
  },
  {
    id: "food-halal-126",
    name: "Shah's Halal",
    type: "food",
    level: "100",
    section: "126",
    x: 78,
    y: 63,
    operationalNote: "Halal food location near Section 126.",
    volunteerAction: "Use for halal food requests from lower-level fans."
  },
  {
    id: "food-veg-117",
    name: "Vegetarian Options",
    type: "food",
    level: "100",
    section: "117",
    x: 74,
    y: 42,
    operationalNote: "Vegetarian options are listed around Section 117 and other concourse locations.",
    volunteerAction: "Route vegetarian requests to Section 117 when nearby."
  },
  {
    id: "food-kosher-144",
    name: "Kosher Options",
    type: "food",
    level: "100",
    section: "144",
    x: 35,
    y: 20,
    operationalNote: "Kosher options are listed near Section 144 and other levels.",
    volunteerAction: "Use for kosher food requests on the lower concourse."
  },
  {
    id: "rail-meadowlands",
    name: "Meadowlands Rail Service",
    type: "transport",
    level: "parking",
    x: 80,
    y: 62,
    operationalNote: "NJ TRANSIT rail delivers guests directly to the front door of MetLife Stadium for large events.",
    volunteerAction: "For event egress, route rail passengers toward MetLife or Verizon Gates."
  },
  {
    id: "bus-lot-k",
    name: "Coach USA / Lot K Bus Area",
    type: "transport",
    level: "parking",
    x: 63,
    y: 80,
    operationalNote: "Coach USA bus drop-off and pick-up is in Lot K near the Quest Diagnostics Performance Center.",
    volunteerAction: "Use the MetLife Gate path for bus passengers headed to Lot K."
  }
];

export const metlifePoiTypes: { id: "all" | MetLifePoiType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "gate", label: "Gates" },
  { id: "guest-services", label: "Guest Services" },
  { id: "food", label: "Food" },
  { id: "accessibility", label: "Accessibility" },
  { id: "transport", label: "Transport" },
  { id: "parking", label: "Parking" }
];

/**
 * Working branch records (PRD section 06, workbook Clinics sheet).
 * Every flag marked `false` here is a pre-launch verification item for clinic
 * operations. Unverified facts are hidden from structured data and "Open now".
 */
export type BranchSeed = {
  slug: string;
  name: string;
  shortName: string;
  aliases: string[];
  streetAddress: string;
  floor: string | null;
  landmark: string | null;
  locality: string;
  postalCode: string;
  phone: string | null;
  phoneVerified: boolean;
  whatsapp: string | null;
  whatsappLabel: string | null;
  mapUrl: string | null;
  addressVerified: boolean;
  hoursVerified: boolean;
  /** Weekly intervals as published on the previous site: [day 0-6, opens, closes]. */
  hours: [number, string, string][];
  tourVideoId: string | null;
  story: string | null;
  queueId: string;
  status: "published" | "held";
  verificationNote: string;
  sortOrder: number;
};

const DAILY_LEGACY_HOURS: [number, string, string][] = [0, 1, 2, 3, 4, 5, 6].map(
  (d) => [d, "10:30", "19:30"],
);

export const BRANCHES: BranchSeed[] = [
  {
    slug: "whitefield",
    name: "Aesthetica Veda Whitefield",
    shortName: "Whitefield",
    aliases: ["Sadaramangala", "Whitefield Main Road"],
    streetAddress: "222/220/A, Whitefield Main Road, Sadaramangala",
    floor: "2nd Floor",
    landmark: "Above the BMW Deutsche Motoren showroom, opposite Sheraton Grand",
    locality: "Whitefield",
    postalCode: "560048",
    phone: "+916366789520",
    phoneVerified: false,
    whatsapp: "+916366789520",
    whatsappLabel: "Message central reception",
    mapUrl: null,
    addressVerified: false,
    hoursVerified: false,
    hours: DAILY_LEGACY_HOURS,
    tourVideoId: "25ijlpqunzQ",
    story:
      "Aesthetica Veda opened its first clinic in Whitefield, offering dermatology, dentistry and plastic surgery under one roof.",
    queueId: "whitefield",
    status: "published",
    verificationNote:
      "Confirm entrance above the showroom, map pin, central WhatsApp ownership and weekly hours with reception.",
    sortOrder: 1,
  },
  {
    slug: "hrbr-layout",
    name: "Aesthetica Veda HRBR Layout",
    shortName: "HRBR Layout",
    aliases: ["Kalyan Nagar", "Kammanahalli"],
    streetAddress: "TRINE House, Room 2, 4M-403, Kammanahalli Main Road, HRBR Layout 3rd Block, Kalyan Nagar",
    floor: "2nd Floor",
    landmark: null,
    locality: "HRBR Layout",
    postalCode: "560043",
    phone: "+916366789521",
    phoneVerified: false,
    whatsapp: null,
    whatsappLabel: null,
    mapUrl: "https://maps.app.goo.gl/JSLh7gDKWKCNrEqJA",
    addressVerified: false,
    hoursVerified: false,
    hours: DAILY_LEGACY_HOURS,
    tourVideoId: "vXMd00rIhJE",
    story: null,
    queueId: "hrbr-layout",
    status: "published",
    verificationNote:
      "Confirm HRBR Layout, Kammanahalli and Kalyan Nagar refer to one premises; confirm room and map pin.",
    sortOrder: 2,
  },
  {
    slug: "koramangala",
    name: "Aesthetica Veda Koramangala",
    shortName: "Koramangala",
    aliases: ["Docube Healthcare Koramangala"],
    streetAddress: "Docube Healthcare, Sulochana Building, 365, 1st Cross Road, 3rd Block, Koramangala",
    floor: null, // 1st floor (Suites 6 & 7) vs 2nd floor: unresolved
    landmark: null,
    locality: "Koramangala",
    postalCode: "560034",
    phone: "+916366789522",
    phoneVerified: false,
    whatsapp: null,
    whatsappLabel: null,
    mapUrl: "https://maps.app.goo.gl/vESy4QjcpxBm1yiL8",
    addressVerified: false,
    hoursVerified: false,
    hours: DAILY_LEGACY_HOURS,
    tourVideoId: "gd9cDO0_Q4M",
    story:
      "The Koramangala clinic opened in August 2023 at the premises of Docube Healthcare, with dermatology, dentistry and plastic surgery services.",
    queueId: "koramangala",
    status: "published",
    verificationNote:
      "BLOCKED: 1st floor (Suites 6 & 7) vs 2nd floor. Verify on site before publishing floor, directions or address schema.",
    sortOrder: 3,
  },
  {
    slug: "sarjapur-road",
    name: "Aesthetica Veda Sarjapur Road",
    shortName: "Sarjapur Road",
    aliases: [],
    streetAddress: "Survey No. 25, SGR-3, Docube Healthcare, 1A4, Sarjapur Main Road, Janatha Colony",
    floor: "2nd Floor",
    landmark: null,
    locality: "Sarjapur Road",
    postalCode: "560035",
    phone: null,
    phoneVerified: false,
    whatsapp: null,
    whatsappLabel: null,
    mapUrl: null,
    addressVerified: false,
    hoursVerified: false,
    hours: [],
    tourVideoId: null,
    story: null,
    queueId: "sarjapur-road",
    status: "held",
    verificationNote:
      "Campaign listing only. Withhold page, schema and booking option until operations verifies the location.",
    sortOrder: 4,
  },
];

/** Requests without an explicit branch ("Help me choose") go here. */
export const CENTRAL_QUEUE = "central";

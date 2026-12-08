/**
 * Treatment catalogue from the migration workbook (Routes sheet, 38 treatments).
 * Names follow the previous site's menu; encoded legacy paths move to clean slugs
 * (PRD section 27). Synonyms drive internal search (PRD sections 11 and 16).
 */
export type CatalogueHub = {
  slug: "skin" | "hair" | "plastic-surgery" | "dental";
  name: string;
  intro: string;
  schemaSpecialty: string | null;
};

export const HUBS: CatalogueHub[] = [
  {
    slug: "skin",
    name: "Skin",
    intro:
      "Dermatology care for acne, scars, pigmentation, ageing skin and skin growths at our Bengaluru clinics.",
    schemaSpecialty: "Dermatology",
  },
  {
    slug: "hair",
    name: "Hair",
    intro:
      "Assessment and treatment for hair loss, hair transplantation and laser hair reduction.",
    schemaSpecialty: null, // no schema.org enumeration for hair; do not invent one
  },
  {
    slug: "plastic-surgery",
    name: "Plastic Surgery",
    intro:
      "Cosmetic and reconstructive procedures of the face and body, discussed in detail with a plastic surgeon before any decision.",
    schemaSpecialty: "PlasticSurgery",
  },
  {
    slug: "dental",
    name: "Dental",
    intro:
      "General, cosmetic and children's dentistry, from cleaning and fillings to implants and clear aligners.",
    schemaSpecialty: "Dentistry",
  },
];

export type CatalogueTreatment = {
  slug: string;
  legacyPath: string;
  hub: CatalogueHub["slug"];
  name: string;
  legacyName: string;
  synonyms?: string[];
  schemaType?: "MedicalProcedure" | "SurgicalProcedure" | "MedicalTherapy";
  featured?: { label: string; href: string; order: number };
  /** Anchor id for the overview heading (e.g. clear-aligners). */
  overviewAnchor?: string;
  overviewHeading?: string;
};

export const TREATMENTS: CatalogueTreatment[] = [
  // Skin (11)
  { slug: "acne-scar-treatment", legacyPath: "/acne-scar-treatment", hub: "skin", name: "Acne Scar Treatment", legacyName: "Acne scar treatment", synonyms: ["scar treatment", "scars", "pitted scars", "acne marks"], featured: { label: "Scar Treatment", href: "/acne-scar-treatment", order: 4 } },
  { slug: "acne-treatment", legacyPath: "/acne-treatment", hub: "skin", name: "Acne Treatment", legacyName: "Acne treatment", synonyms: ["pimples", "breakouts", "acne"] , schemaType: "MedicalTherapy" },
  { slug: "anti-wrinkles-treatment", legacyPath: "/anti-wrinkles-treatment", hub: "skin", name: "Anti-Wrinkle Treatment", legacyName: "Anti Wrinkles treatment", synonyms: ["wrinkles", "fine lines", "botox", "anti ageing", "anti aging"] },
  { slug: "chemical-peels", legacyPath: "/chemical-peels", hub: "skin", name: "Chemical Peels", legacyName: "Chemical Peels", synonyms: ["peel", "pigmentation", "skin peel"], schemaType: "MedicalTherapy" },
  { slug: "dermal-fillers", legacyPath: "/dermal-fillers", hub: "skin", name: "Dermal Fillers", legacyName: "Dermal fillers", synonyms: ["fillers", "lip fillers", "hyaluronic acid"] },
  { slug: "mnrf", legacyPath: "/mnrf", hub: "skin", name: "MNRF (Microneedling Radiofrequency)", legacyName: "MNRF", synonyms: ["microneedling", "radiofrequency", "rf microneedling"] },
  { slug: "mole-removal", legacyPath: "/mole-removal", hub: "skin", name: "Mole Removal", legacyName: "Mole removal", synonyms: ["moles", "skin tags", "mole"] },
  { slug: "silk-peel-diamond-glow", legacyPath: "/silk-peel-%E2%80%93-diamond-glow", hub: "skin", name: "Silk Peel – Diamond Glow", legacyName: "Silk Peel – Diamond Glow", synonyms: ["diamond glow", "silkpeel", "dermalinfusion", "facial"], schemaType: "MedicalTherapy" },
  { slug: "skin-tightening", legacyPath: "/skin-tightening", hub: "skin", name: "Skin Tightening", legacyName: "Skin Tightening", synonyms: ["sagging skin", "hifu", "tightening"] },
  { slug: "q-switch-laser-treatment", legacyPath: "/q-switch-laser-treatment", hub: "skin", name: "Q-Switch Laser Treatment", legacyName: "Q-Switch Laser treatment", synonyms: ["tattoo removal", "pigmentation laser", "q switch", "melasma"] },
  { slug: "wart-removal", legacyPath: "/wart-removal", hub: "skin", name: "Wart Removal", legacyName: "Wart Removal", synonyms: ["warts", "verruca"] },
  // Hair (4)
  { slug: "hair-loss", legacyPath: "/hair-loss%2Fbalding", hub: "hair", name: "Hair Loss and Balding", legacyName: "Hair loss/balding", synonyms: ["balding", "hair fall", "alopecia", "thinning hair"], schemaType: "MedicalTherapy" },
  { slug: "hair-transplantation", legacyPath: "/hair-transplantation", hub: "hair", name: "Hair Transplantation", legacyName: "Hair Transplantation", synonyms: ["hair transplant", "fue", "fut", "ht"], schemaType: "SurgicalProcedure", featured: { label: "Hair Transplant", href: "/hair-transplantation", order: 1 } },
  { slug: "laser-hair-reduction", legacyPath: "/laser-hair-reduction", hub: "hair", name: "Laser Hair Reduction", legacyName: "Laser Hair Reduction", synonyms: ["hair removal", "laser hair removal", "unwanted hair", "lhr"], featured: { label: "Laser Hair Reduction", href: "/laser-hair-reduction", order: 3 } },
  { slug: "prp", legacyPath: "/prp", hub: "hair", name: "PRP (Platelet-Rich Plasma)", legacyName: "PRP", synonyms: ["platelet rich plasma", "prp therapy", "hair prp"], schemaType: "MedicalTherapy" },
  // Plastic surgery (10)
  { slug: "blepharoplasty", legacyPath: "/blepharoplasty", hub: "plastic-surgery", name: "Blepharoplasty", legacyName: "Blepharoplasty", synonyms: ["eyelid surgery", "eye bags", "droopy eyelids"], schemaType: "SurgicalProcedure" },
  { slug: "chin-augmentation", legacyPath: "/chin-augmentation", hub: "plastic-surgery", name: "Chin Augmentation", legacyName: "Chin Augmentation", synonyms: ["genioplasty", "chin implant"], schemaType: "SurgicalProcedure" },
  { slug: "ear-lobe-repair", legacyPath: "/ear-lobe-repair", hub: "plastic-surgery", name: "Ear Lobe Repair", legacyName: "Ear Lobe Repair", synonyms: ["torn earlobe", "earlobe repair", "split earlobe"], schemaType: "SurgicalProcedure" },
  { slug: "facelift-and-necklift", legacyPath: "/facelift-and-necklift", hub: "plastic-surgery", name: "Facelift and Necklift", legacyName: "Facelift and Necklift", synonyms: ["face lift", "neck lift", "rhytidectomy"], schemaType: "SurgicalProcedure" },
  { slug: "fat-grafting", legacyPath: "/fat-grafting", hub: "plastic-surgery", name: "Fat Grafting", legacyName: "Fat Grafting", synonyms: ["fat transfer", "lipofilling"], schemaType: "SurgicalProcedure" },
  { slug: "rhinoplasty", legacyPath: "/rhinoplasty%2F-nose-job", hub: "plastic-surgery", name: "Rhinoplasty (Nose Job)", legacyName: "Rhinoplasty/ Nose job", synonyms: ["nose job", "nose surgery", "nose reshaping"], schemaType: "SurgicalProcedure" },
  { slug: "breast-augmentation", legacyPath: "/breast-augmentation", hub: "plastic-surgery", name: "Breast Augmentation", legacyName: "Breast Augmentation", synonyms: ["breast implants", "breast enlargement"], schemaType: "SurgicalProcedure" },
  { slug: "gynaecomastia", legacyPath: "/gynaecomastia", hub: "plastic-surgery", name: "Gynaecomastia", legacyName: "Gynaecomastia", synonyms: ["gynecomastia", "male breast reduction", "man boobs"], schemaType: "SurgicalProcedure" },
  { slug: "abdominoplasty", legacyPath: "/abdominoplasty", hub: "plastic-surgery", name: "Abdominoplasty (Tummy Tuck)", legacyName: "Abdominoplasty", synonyms: ["tummy tuck", "abdomen"], schemaType: "SurgicalProcedure" },
  { slug: "liposuction", legacyPath: "/liposuction", hub: "plastic-surgery", name: "Liposuction", legacyName: "Liposuction", synonyms: ["lipo", "fat removal", "360 lipo", "lipoma"], schemaType: "SurgicalProcedure" },
  // Dental (13)
  { slug: "correction-of-gummy-smile", legacyPath: "/correction-of-gummy-smile", hub: "dental", name: "Correction of Gummy Smile", legacyName: "Correction of gummy smile", synonyms: ["gummy smile", "gum contouring"] },
  { slug: "dental-implants", legacyPath: "/dental-implants", hub: "dental", name: "Dental Implants", legacyName: "Dental Implants", synonyms: ["implant", "missing tooth", "tooth replacement"], schemaType: "SurgicalProcedure" },
  { slug: "dental-veneers", legacyPath: "/dental-veneers", hub: "dental", name: "Dental Veneers", legacyName: "Dental Veneers", synonyms: ["veneers", "laminates", "smile makeover"] },
  { slug: "dentures-and-crowns", legacyPath: "/dentures-and-crowns", hub: "dental", name: "Dentures and Crowns", legacyName: "Dentures and crowns", synonyms: ["denture", "crown", "cap", "bridge"] },
  { slug: "extractions-of-teeth", legacyPath: "/extractions-of-teeth", hub: "dental", name: "Tooth Extraction", legacyName: "Extractions of teeth", synonyms: ["extraction", "wisdom tooth", "tooth removal"], schemaType: "SurgicalProcedure" },
  { slug: "fillings-and-restorations", legacyPath: "/fillings-%2F-restorations", hub: "dental", name: "Fillings and Restorations", legacyName: "Fillings / Restorations", synonyms: ["filling", "cavity", "tooth decay", "restoration"] },
  { slug: "fluoride-application", legacyPath: "/fluoride-application", hub: "dental", name: "Fluoride Application", legacyName: "Fluoride application", synonyms: ["fluoride", "varnish"], schemaType: "MedicalTherapy" },
  { slug: "gingival-depigmentation", legacyPath: "/gingival-depigmentation", hub: "dental", name: "Gingival Depigmentation", legacyName: "Gingival depigmentation", synonyms: ["dark gums", "gum bleaching", "gum depigmentation"] },
  { slug: "orthodontic-treatment", legacyPath: "/orthodontic-treatment", hub: "dental", name: "Orthodontic Treatment", legacyName: "Orthodontic treatment", synonyms: ["clear aligners", "aligners", "invisalign", "braces", "teeth straightening"], featured: { label: "Clear Aligners", href: "/orthodontic-treatment#clear-aligners", order: 2 }, overviewAnchor: "clear-aligners", overviewHeading: "Clear aligners" },
  { slug: "paediatric-treatment", legacyPath: "/paediatric-treatment", hub: "dental", name: "Paediatric Dentistry", legacyName: "Paediatric treatment", synonyms: ["pediatric", "children's dentist", "kids dentist", "baby teeth"] },
  { slug: "root-canal-treatment", legacyPath: "/root-canal-treatment", hub: "dental", name: "Root Canal Treatment", legacyName: "Root canal treatment", synonyms: ["rct", "root canal", "toothache"] },
  { slug: "teeth-cleaning-or-scaling", legacyPath: "/teeth-cleaning-or-scaling", hub: "dental", name: "Teeth Cleaning or Scaling", legacyName: "Teeth cleaning or Scaling", synonyms: ["scaling", "cleaning", "polishing", "tartar"] },
  { slug: "teeth-whitening", legacyPath: "/teeth-whitening", hub: "dental", name: "Teeth Whitening", legacyName: "Teeth Whitening", synonyms: ["whitening", "bleaching", "stains"] },
];

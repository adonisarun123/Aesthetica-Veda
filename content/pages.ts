import type { TreatmentSection } from "../src/db/schema";

/**
 * Generic pages. About and Terms carry legacy text verbatim (see
 * content/legacy/pages.json). Privacy and Editorial policy are new drafts that
 * describe what this website actually does; both need sign-off from the clinic
 * and its counsel before launch (PRD section 22).
 */
export type PageSeed = {
  path: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  sections: TreatmentSection[];
  sourceUrl?: string;
};

const p = (text: string) => ({ type: "p" as const, text });
const ul = (items: string[]) => ({ type: "ul" as const, items });

export const PAGES: PageSeed[] = [
  {
    path: "/about",
    title: "About Aesthetica Veda",
    seoTitle: "About Aesthetica Veda · Skin, Hair, Dental & Plastic Surgery in Bengaluru",
    seoDescription:
      "Aesthetica Veda is a chain of clinics in Bengaluru offering dermatology, dentistry and plastic surgery in Whitefield, HRBR Layout and Koramangala.",
    sourceUrl: "https://aestheticaveda.com/",
    sections: [
      {
        id: "comprehensive-care",
        heading: "Comprehensive Cosmetic Care",
        blocks: [
          p(
            "Aesthetica Veda is a leading chain of cosmetic clinics offering a wide range of services, including dermatology, dentistry, and plastic surgery. Our experts provide top-quality skin care, hair care, dental care, and cosmetic surgery treatments to help our patients look and feel their best. Our clinics are conveniently located in Whitefield, Koramangala, and HRBR Layout.",
          ),
        ],
      },
      {
        id: "what-we-offer",
        heading: "What We Offer",
        blocks: [
          p(
            "Expert care. At Aesthetica Veda, we utilize the latest technology and equipment to offer the most advanced cosmetic treatments and procedures for our patients.",
          ),
          p(
            "Compassionate care. We understand that cosmetic treatments can be frustrating and sometimes even scary. That's why we take the time to listen to our patients and provide compassionate care, ensuring you feel comfortable at every visit.",
          ),
        ],
      },
      {
        id: "our-story",
        heading: "Our Story",
        blocks: [
          p("We opened our flagship clinic in Whitefield in February 2022."),
          p("We continued our growth with a second clinic in HRBR Layout in September 2022."),
          p(
            "We then opened doors in Koramangala in August 2023 at the premises of Docube Healthcare. We have Dermatology, Dentistry & Plastic surgery services at the Koramangala branch.",
          ),
        ],
      },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy Notice",
    seoTitle: "Privacy Notice · Aesthetica Veda",
    seoDescription:
      "How Aesthetica Veda handles the contact details you share when you request a consultation, and how to exercise your rights.",
    sections: [
      {
        id: "who-we-are",
        heading: "Who we are",
        blocks: [
          p(
            "Aesthetica Veda (“we”, “our”, “us”) operates skin, hair, dental and plastic surgery clinics in Bengaluru, India. This notice explains how we handle personal information collected through this website.",
          ),
        ],
      },
      {
        id: "what-we-collect",
        heading: "What we collect",
        blocks: [
          p("When you request a consultation, we collect only what we need to call you back:"),
          ul([
            "your name and mobile number (required);",
            "your email address, if you choose to give it;",
            "the clinic, service, clinician and callback window you choose, if any;",
            "the time you gave permission to be contacted and the version of the wording you agreed to.",
          ]),
          p(
            "The website does not ask for symptoms, medical reports, photographs, dates of birth or payment details. Please do not send them through the website. A parent or guardian should use their own contact details when requesting a visit for a child.",
          ),
        ],
      },
      {
        id: "how-we-use-it",
        heading: "How we use it",
        blocks: [
          p(
            "Reception staff at the clinic you choose (or our central reception team, if you ask us to help you choose) use your details to call you and arrange a visit. Submitting a request does not book an appointment: our team confirms the date and time with you separately.",
          ),
          p(
            "We do not sell your information or use it for advertising. We do not use advertising pixels, session recording or optional analytics on this website.",
          ),
        ],
      },
      {
        id: "storage-and-retention",
        heading: "Storage and retention",
        blocks: [
          p(
            "Requests are stored in a secured database and are visible only to staff whose role requires it. We keep requests only for as long as needed to arrange and follow up your visit, under a retention schedule agreed by the clinic.",
          ),
        ],
      },
      {
        id: "your-rights",
        heading: "Your choices and rights",
        blocks: [
          p(
            "You can ask to see, correct or delete the information you gave us, or withdraw your permission to be contacted, by emailing contact.blr@aestheticaveda.com or calling any of our clinics. We will verify your identity before acting on the request.",
          ),
        ],
      },
      {
        id: "changes",
        heading: "Changes to this notice",
        blocks: [p("Notice version 2026-12-08. We will update this page if what the website collects changes.")],
      },
    ],
  },
  {
    path: "/editorial-policy",
    title: "Editorial Policy",
    seoTitle: "Editorial Policy · Aesthetica Veda",
    seoDescription:
      "How Aesthetica Veda prepares, reviews and updates the treatment information and patient guides on this website.",
    sections: [
      {
        id: "purpose",
        heading: "Purpose of our content",
        blocks: [
          p(
            "Our treatment pages and patient guides help you prepare questions for a consultation. They are not a substitute for professional advice, diagnosis or treatment. Results vary from person to person.",
          ),
        ],
      },
      {
        id: "review",
        heading: "Clinical review",
        blocks: [
          p(
            "Clinical pages show the name of the reviewing clinician and the date of the last clinical review once that review is complete. We reassess clinical content at least every 12 months, or sooner if guidance, equipment, clinicians or service availability change.",
          ),
        ],
      },
      {
        id: "report-an-error",
        heading: "Report an error",
        blocks: [
          p(
            "If you spot something that looks wrong or out of date, please email contact.blr@aestheticaveda.com with the page address. We review every report.",
          ),
        ],
      },
    ],
  },
  {
    path: "/careers",
    title: "Careers",
    seoTitle: "Careers · Aesthetica Veda",
    seoDescription: "Work with Aesthetica Veda's clinics in Bengaluru.",
    sourceUrl: "https://aestheticaveda.com/contact-us",
    sections: [
      {
        id: "apply",
        heading: "Join our team",
        blocks: [
          p(
            "If you're interested in one of our open positions, email your CV to our team at contact.blr@aestheticaveda.com with “Careers” in the subject line. Job applications are handled separately from patient enquiries.",
          ),
        ],
      },
    ],
  },
];

/** Terms are migrated verbatim from the legacy page (content/legacy/pages.json). */
export const TERMS_SOURCE = "/terms-and-conditions";

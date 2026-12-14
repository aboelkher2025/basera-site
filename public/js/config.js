/* Site configuration. Edit here, not in the markup.
   contactPhoneHref is the dial string (no spaces); contactPhone is what people read.
   Anything left empty is simply not shown. */
window.BASERA_CONFIG = {
  contactEmail: "hello@basera.sa",        // TODO: replace with the real address before launch
  contactPhone: "+966 50 000 0000",       // TODO: replace with the real number before launch
  contactPhoneHref: "+966500000000",
  whatsapp: "",                           // digits only, with country code, e.g. "9665XXXXXXXX"
  address: { en: "", ar: "" },            // office address, shown in the footer and on the contact page
  crNumber: "",                           // commercial registration number
  vatNumber: "",                          // VAT registration number
  social: { linkedin: "", x: "", youtube: "", instagram: "" },   // full profile URLs
  // Home page photographs. Put the files in public/img/home/ and name them here; while a
  // slot is empty the page shows its drawn artwork instead.
  // (The current pictures are free stock photographs; see public/img/home/CREDITS.md.)
  slidePhotos: ["img/home/slide-1.webp", "img/home/slide-2.webp", "img/home/slide-3.webp", "img/home/slide-4.webp", "img/home/slide-5.webp"],   // one per banner slide, 1460 x 624
  homeImage: "img/home/person.webp",       // the person beside "Bassera in Numbers", cut out on a transparent background
  portalUrl: "learn.html"
};

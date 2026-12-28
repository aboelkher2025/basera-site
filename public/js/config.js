/* Site configuration. Edit here, not in the markup.
   contactPhoneHref is the dial string (no spaces); contactPhone is what people read.
   Anything left empty is simply not shown. */
window.BASERA_CONFIG = {
  // The database behind the site. The key is the public one: it is meant to be in the page, and
  // row-level security in the database decides what it may read or write. Named once, here.
  backend: {
    url: "https://brlhihishoilxyslwubj.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJybGhpaGlzaG9pbHh5c2x3dWJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDYyNzEsImV4cCI6MjEwNDg4MjI3MX0.xOcmd_ANs4wN7S5Cy7tTl5-St-iX73q_Ro5wRydaH4I"
  },
  contactEmail: "hello@basera.sa",        // TODO: replace with the real address before launch
  contactPhone: "+966 567909801",         // the same number the database holds; shown only when the database cannot be reached
  contactPhoneHref: "+966567909801",
  whatsapp: "",                           // digits only, with country code, e.g. "9665XXXXXXXX"
  adviser: { name:{ en:"", ar:"" }, role:{ en:"", ar:"" } },   // the person named on each course page as the course adviser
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

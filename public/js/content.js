/* Bassera site content that only Bassera can supply: people, clients, client quotes,
   company statements, course dates. A section appears on the site as soon as its list
   here has entries, and stays hidden while it is empty, so nothing invented is ever shown.
   To see every section laid out with marked sample entries, open any page with ?preview=1
   (and ?preview=0 to leave the preview).

   Text takes both languages: { en:"…", ar:"…" }. */
window.BASERA_CONTENT = {

  // About page. vision and mission are one sentence each; values are short phrases;
  // timeline entries are { year:"2026", text:{ en:"…", ar:"…" } }, newest first.
  about: {
    vision:  null,
    mission: null,
    values:  [],
    timeline: []
  },

  // Our team page. Each person: { name:{en,ar}, role:{en,ar}, bio:{en,ar}, photo:"img/people/name.jpg" (optional) }
  team: {
    management: [],
    trainers: []
  },

  // Clients page, grouped by industry: { industry:{en,ar}, names:["Company A", "Company B"] }
  // List a client only with its agreement.
  clients: [],

  // Testimonials, home page and Testimonials page: { quote:{en,ar}, name:{en,ar}, company:{en,ar} }
  // Publish a quote only with the person's permission.
  testimonials: [],

  // Reviews on a course page: { course:"HR-05", stars:5, quote:{en,ar}, name:{en,ar}, company:{en,ar} }
  // The rating on the course page is the average of the stars. Publish a review only with the person's permission.
  reviews: [],

  // Course dates, shown on the course page and in the registration form:
  // { course:"HR-05", start:"2027-02-07", end:"2027-02-08", format:"classroom" | "online" | "blended",
  //   lang:"ar" | "en", place:{ en:"Riyadh", ar:"الرياض" } }
  sessions: [],

  // Events on the calendar (open days, talks): { id, title:{en,ar}, about:{en,ar}, start, end, from:"16:00", to:"19:00", place:{en,ar} }
  // They come from the program's calendar through the database; keep this empty.
  events: []
};

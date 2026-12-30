/* Paloma Lending: data for the payment calculator and home value estimator.
   Every figure is from a public, official source. See
   paloma-site-notes/tools-2026-12-07/sources.md. Update these numbers each year. */
window.PALOMA_DATA = {
  tax: {
    year: 2026,
    source: "Potter-Randall Appraisal District, “2026 Tax Rates for Districts in Potter and Randall Counties”",
    sourceUrl: "https://www.prad.org/potter-and-randall-tax-codes-tax-rates",
    exemptUrl: "https://www.prad.org/types-of-exemptions",
    /* rate = dollars per $100 of taxable value; hs = general residence homestead exemption ($) */
    units: {
      P:  { name: "Potter County",                         rate: 0.622680, hs: 0 },
      R:  { name: "Randall County",                        rate: 0.400930, hs: 0 },
      F:  { name: "City of Amarillo",                      rate: 0.430700, hs: 0 },
      G:  { name: "City of Canyon",                        rate: 0.504380, hs: 0 },
      X:  { name: "City of Happy",                         rate: 0.535000, hs: 0 },
      V:  { name: "Village of Palisades",                  rate: 0.113850, hs: 0 },
      Z:  { name: "Village of Timbercreek Canyon",         rate: 0.160150, hs: 0 },
      Q:  { name: "Village of Bishop Hills",               rate: 0.074560, hs: 0 },
      C:  { name: "Amarillo College",                      rate: 0.246700, hs: 0 },
      B:  { name: "Amarillo ISD",                          rate: 0.864400, hs: 140000 },
      E:  { name: "Canyon ISD",                            rate: 0.915400, hs: 140000 },
      D:  { name: "Bushland ISD",                          rate: 1.027910, hs: 140000 },
      I:  { name: "Highland Park ISD",                     rate: 0.953100, hs: 140000 },
      L:  { name: "River Road ISD",                        rate: 0.919700, hs: 140000 },
      T:  { name: "Wildorado ISD",                         rate: 1.112800, hs: 140000 },
      W:  { name: "Happy ISD",                             rate: 0.780700, hs: 140000 },
      H:  { name: "High Plains Water District (Potter)",   rate: 0.002976, hs: 0 },
      S:  { name: "High Plains Water District (Randall)",  rate: 0.002976, hs: 0 },
      J:  { name: "Panhandle Groundwater District #3",     rate: 0.007618, hs: 0 },
      M:  { name: "South Randall County Hospital District",rate: 0.032740, hs: 0 }
    },
    counties: { "Potter County": "P", "Randall County": "R" },
    places:   { "Amarillo city": "F", "Canyon city": "G", "Happy town": "X", "Happy city": "X",
                "Palisades village": "V", "Timbercreek Canyon village": "Z", "Bishop Hills town": "Q", "Bishop Hills village": "Q" },
    isds: { "Amarillo Independent School District": "B", "Canyon Independent School District": "E",
            "Bushland Independent School District": "D", "Highland Park Independent School District": "I",
            "River Road Independent School District": "L", "Wildorado Independent School District": "T",
            "Happy Independent School District": "W" }
  },
  value: {
    /* Realtor.com Economic Research, Residential Listings Database. Median LISTING price per sq ft, November 2026.
       Published Dec 7, 2026: https://www.realtor.com/research/data/ */
    month: "November 2026",
    source: "Realtor.com® Economic Research, Residential Listings Database",
    sourceUrl: "https://www.realtor.com/research/data/",
    metro: { name: "Amarillo metro", ppsf: 160, active: 833 },
    county: { "Potter County": { ppsf: 137, active: 296 }, "Randall County": { ppsf: 172, active: 503 } },
    zip: {
      "79015": { ppsf: 190, active: 103, ok: 1 }, "79042": { ppsf: 103, active: 3, ok: 0 },
      "79101": { ppsf: 84, active: 5, ok: 0 },   "79102": { ppsf: 113, active: 25, ok: 1 },
      "79103": { ppsf: 129, active: 16, ok: 0 }, "79104": { ppsf: 112, active: 8, ok: 0 },
      "79106": { ppsf: 128, active: 79, ok: 0 }, "79107": { ppsf: 111, active: 53, ok: 1 },
      "79108": { ppsf: 147, active: 32, ok: 1 }, "79109": { ppsf: 137, active: 107, ok: 1 },
      "79110": { ppsf: 137, active: 37, ok: 1 }, "79118": { ppsf: 180, active: 99, ok: 1 },
      "79119": { ppsf: 201, active: 122, ok: 1 },"79121": { ppsf: 147, active: 30, ok: 1 },
      "79124": { ppsf: 205, active: 81, ok: 1 }
    },
    /* Texas Real Estate Research Center at Texas A&M University, Amarillo local market area (MLS sales), October 2026 */
    trerc: { month: "October 2026", median: 254000, sales: 162, url: "https://trerc.tamu.edu/housing-activity-data/lma/amarillo/" }
  }
};

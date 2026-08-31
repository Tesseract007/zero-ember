export const site = {
  name: "Zero Ember",
  email: "aman@zeroember.com",
  title: "Zero Ember — Recover the opportunities you've already paid for.",
  description:
    "Zero Ember helps home-service companies identify and re-engage qualified opportunities already in their pipeline, then returns interested homeowners to their sales team.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  indexable: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
} as const;

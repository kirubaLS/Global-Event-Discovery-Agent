/*
  contact.js - single source of truth for the public contact address and
  the source tag stamped on every enquiry.

  LeadStrategus uses one shared inbox (mail@leadstrategus.com) across all
  of its sites. To tell ExpoToFunnel enquiries apart, the address stays
  the same but the source is hidden inside the message: mailto links
  pre-fill an "[ExpoToFunnel]" subject, and the contact form adds hidden
  source fields (see ContactPage.jsx).
*/
export const SITE_SOURCE = 'ExpoToFunnel'
export const SITE_DOMAIN = 'expotofunnel.com'
export const CONTACT_EMAIL = 'mail@leadstrategus.com'
// Parent-site contact page. The utm tag is the hidden source marker for
// visitors who leave ExpoToFunnel to enquire on leadstrategus.com.
export const CONTACT_URL =
  `https://leadstrategus.com/contact/?utm_source=${SITE_SOURCE.toLowerCase()}&utm_medium=referral`
export const CONTACT_MAILTO =
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[${SITE_SOURCE}] Enquiry`)}`

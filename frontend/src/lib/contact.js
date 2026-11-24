/*
  contact.js - single source of truth for the public contact address and
  the source tag stamped on every enquiry.

  LeadStrategus uses one shared inbox (mail@leadstrategus.com) across all
  of its sites. To tell ExpoToFunnel enquiries apart we use plus
  addressing: mail+expotofunnel@leadstrategus.com still lands in the
  mail@ inbox (Google Workspace delivers +tags automatically), but the
  "To:" line shows "+expotofunnel", so it can be filtered or labelled.
*/
export const SITE_SOURCE = 'ExpoToFunnel'
export const SITE_DOMAIN = 'expotofunnel.com'
export const CONTACT_EMAIL = 'mail+expotofunnel@leadstrategus.com'
export const CONTACT_MAILTO =
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[${SITE_SOURCE}] Enquiry`)}`

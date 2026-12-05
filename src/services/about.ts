import aboutData from '@/data/about.json'
import type { About } from '@/types/portfolio'

/** Single access point to the Info page content. */
export function getAbout(): About {
  return aboutData as About
}

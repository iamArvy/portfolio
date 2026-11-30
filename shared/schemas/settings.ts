import * as z from 'zod'
import { AVAILABILITY_STATUSES, HOMEPAGE_SECTION_IDS, SETTINGS_SECTIONS } from '../constants/console'
import { assetUrlField, idSchema } from './common'

const cta = z.object({ label: z.string().trim().max(60), href: z.string().trim().max(2048) })

export const profileSettingsSchema = z.object({
  fullName: z.string().trim().min(1, 'Name is required').max(100),
  title: z.string().trim().max(120),
  intro: z.string().trim().max(500),
  bio: z.string().trim().max(5000),
  summary: z.string().trim().max(1000),
  photoUrl: assetUrlField,
  resumeUrl: assetUrlField,
})

export const homepageSettingsSchema = z.object({
  heroHeading: z.string().trim().max(200),
  heroDescription: z.string().trim().max(600),
  featuredProjectIds: z.array(idSchema).max(24),
  sections: z.array(z.object({
    id: z.enum(HOMEPAGE_SECTION_IDS),
    label: z.string().trim().max(60),
    visible: z.boolean(),
  })).max(10),
  primaryCta: cta,
  secondaryCta: cta,
})

export const contactSettingsSchema = z.object({
  email: z.email('Enter a valid email address'),
  heading: z.string().trim().max(200),
  description: z.string().trim().max(600),
  links: z.array(z.object({
    id: idSchema,
    label: z.string().trim().min(1, 'Label is required').max(60),
    url: z.string().trim().min(1, 'URL is required').max(2048),
    value: z.string().trim().max(200),
    description: z.string().trim().max(300),
    icon: z.string().trim().max(200),
  })).max(20),
})

export const availabilitySettingsSchema = z.object({
  status: z.enum(AVAILABILITY_STATUSES),
  headline: z.string().trim().max(200),
  message: z.string().trim().max(600),
  workTypes: z.array(z.string().trim().min(1).max(60)).max(12),
  ctaLabel: z.string().trim().max(60),
  ctaHref: z.string().trim().max(2048),
})

export const seoSettingsSchema = z.object({
  defaultTitle: z.string().trim().max(120),
  titleTemplate: z.string().trim().max(120),
  metaDescription: z.string().trim().max(300),
  ogImageUrl: assetUrlField,
  twitterHandle: z.string().trim().max(40),
  canonicalUrl: z.union([z.literal(''), z.url('Enter a valid URL')]),
  allowIndexing: z.boolean(),
})

export const footerSettingsSchema = z.object({
  description: z.string().trim().max(300),
  copyright: z.string().trim().max(200),
  navigation: z.array(z.object({
    label: z.string().trim().min(1).max(60),
    href: z.string().trim().min(1).max(2048),
  })).max(20),
  showSocialLinks: z.boolean(),
})

export const settingsSectionSchemas = {
  profile: profileSettingsSchema,
  homepage: homepageSettingsSchema,
  contact: contactSettingsSchema,
  availability: availabilitySettingsSchema,
  seo: seoSettingsSchema,
  footer: footerSettingsSchema,
} as const

export const settingsSectionParamSchema = z.enum(SETTINGS_SECTIONS)

import type { GlobalConfig } from 'payload'
import { PRIVACY_DEFAULT, SHIPPING_RETURNS_DEFAULT } from './policyDefaults'

const help = 'A blank line starts a new paragraph. Start a line with "## " to make it a heading.'

export const Policies: GlobalConfig = {
  slug: 'policies',
  label: 'Policies',
  admin: { group: 'Site' },
  access: { read: () => true },
  fields: [
    { name: 'shippingReturns', label: 'Shipping & returns', type: 'textarea', defaultValue: SHIPPING_RETURNS_DEFAULT, admin: { description: help, rows: 24 } },
    { name: 'privacy', label: 'Privacy', type: 'textarea', defaultValue: PRIVACY_DEFAULT, admin: { description: help, rows: 24 } },
  ],
}

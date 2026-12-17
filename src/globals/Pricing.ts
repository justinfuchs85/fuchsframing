import type { GlobalConfig, Field } from 'payload'
import { DEFAULT_RATES as d } from '../lib/pricing'

const num = (name: string, label: string, defaultValue: number, description?: string, step = 0.01): Field => ({
  name,
  label,
  type: 'number',
  defaultValue,
  min: 0,
  admin: { step, description, width: '33%' },
})

export const Pricing: GlobalConfig = {
  slug: 'pricing',
  label: 'Pricing',
  admin: {
    group: 'Shop',
    description: 'Your costs and time. The calculator at the top updates as you change anything below; save to keep the numbers.',
  },
  // these are your costs: only you can read them
  access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
  fields: [
    { name: 'calculator', type: 'ui', admin: { components: { Field: '/components/admin/PricingCalculator#PricingCalculator' } } },
    {
      type: 'collapsible',
      label: 'Lumber',
      admin: {
        initCollapsed: false,
        description:
          'Price per board foot of 4/4 stock. Defaults are Woodcraft shelf prices (3/4" × 6" × 36" boards, Dec 2026). A hardwood dealer sells S2S for far less: walnut around $12/bf, cherry $6–11, hard maple $5–9, red oak $4–7. Use what you actually pay.',
      },
      fields: [
        {
          name: 'lumber',
          type: 'group',
          label: false,
          fields: [
            {
              type: 'row',
              fields: [
                num('walnut', 'Walnut $/bf', d.lumber.walnut, 'Woodcraft: $64.99 for 1.5 bf'),
                num('cherry', 'Cherry $/bf', d.lumber.cherry, 'Woodcraft: $31.99'),
                num('oak', 'Red oak $/bf', d.lumber.oak, 'Woodcraft: $22.99'),
                num('maple', 'Maple $/bf', d.lumber.maple, 'Woodcraft: $28.99'),
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            num('wastePct', 'Waste %', d.wastePct, 'Milling, defects and miter offcuts', 1),
            num('stockThickness', 'Stock thickness for bf (in)', d.stockThickness, '4/4 stock counts as 1', 0.25),
            num('ripAllowance', 'Rip allowance (in)', d.ripAllowance, 'Extra width per strip', 0.125),
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Other materials',
      fields: [
        {
          type: 'row',
          fields: [
            num('glazingPerSqIn', 'Glazing $/sq in', d.glazingPerSqIn, '2 mm acrylic; an 11×14 is 154 sq in', 0.001),
            num('matPerSqIn', 'Mat $/sq in', d.matPerSqIn, '4-ply 32×40 sheet around $16', 0.001),
            num('backingPerSqIn', 'Backing $/sq in', d.backingPerSqIn, '3/16" foam board', 0.001),
          ],
        },
        {
          type: 'row',
          fields: [
            num('splineCost', 'Splines per frame', d.splineCost),
            num('hardwarePerFrame', 'Hardware per frame', d.hardwarePerFrame, 'Hanger, wire, turn buttons, bumpers'),
            num('finishPerFrame', 'Finish per frame', d.finishPerFrame, 'Oil, glue, sandpaper'),
          ],
        },
        {
          type: 'row',
          fields: [
            num('overheadPerFrame', 'Shop overhead per frame', d.overheadPerFrame, 'Blades, bits, power'),
            num('packagingPerShipment', 'Box and packing per shipment', d.packagingPerShipment, 'Postage is charged to the customer separately'),
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Your time',
      fields: [
        {
          type: 'row',
          fields: [
            num('hourlyRate', 'Your hourly rate', d.hourlyRate, 'What your shop time is worth to you', 1),
            num('setupHours', 'Setup hours per batch', d.setupHours, 'Milling and saw setup, cleanup. Shared across a batch.', 0.25),
            num('hoursPerFrame', 'Hours per frame', d.hoursPerFrame, 'Glue-up, sanding, finish coats, fitting', 0.25),
          ],
        },
        {
          type: 'row',
          fields: [
            num('hoursPerFoot', 'Hours per foot of perimeter', d.hoursPerFoot, 'Bigger frames take longer to sand and finish', 0.01),
            num('matHours', 'Hours to cut a mat', d.matHours, '', 0.05),
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Fees, profit and market',
      fields: [
        {
          type: 'row',
          fields: [
            num('stripePct', 'Stripe %', d.stripePct, 'Standard US cards: 2.9% + 30¢', 0.1),
            num('stripeFixed', 'Stripe per sale', d.stripeFixed),
            num('profitPct', 'Profit % on top', d.profitPct, 'Beyond paying yourself; covers slow months and new tools', 1),
          ],
        },
        {
          type: 'row',
          fields: [
            num('roundTo', 'Round price up to', d.roundTo, '$5 keeps prices clean', 1),
            num('marketLowPerUI', 'Market low $/united inch', d.marketLowPerUI, 'United inches = art width + height. Handmade solid-wood 11×14s on Etsy mostly run $50–125.', 0.1),
            num('marketHighPerUI', 'Market high $/united inch', d.marketHighPerUI, '', 0.1),
          ],
        },
      ],
    },
  ],
}

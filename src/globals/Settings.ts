import type { GlobalConfig } from 'payload'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Shop settings',
  admin: { group: 'Site' },
  access: { read: () => true },
  fields: [
    { name: 'announcement', type: 'text', admin: { description: 'Optional bar at the top of every page, e.g. "Holiday orders by Dec 10"' } },
    {
      type: 'row',
      fields: [
        { name: 'contactEmail', type: 'email' },
        { name: 'instagram', type: 'text', admin: { description: 'Full URL to your Instagram' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'shippingRate', type: 'number', defaultValue: 15, admin: { description: 'Flat shipping per order, USD' } },
        { name: 'freeShippingOver', type: 'number', admin: { description: 'Optional: free shipping at or above this subtotal' } },
        { name: 'localPickup', type: 'checkbox', defaultValue: true, label: 'Offer free local pickup (Grand Rapids)' },
      ],
    },
    { name: 'shopClosed', type: 'checkbox', defaultValue: false, admin: { description: 'Turn off checkout (e.g. on vacation). Quote form stays open.' } },
  ],
}

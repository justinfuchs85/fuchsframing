import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: { group: 'Site' },
  access: { read: () => true },
  fields: [
    { name: 'headline', type: 'text', defaultValue: 'Frames made from real wood, one at a time.' },
    { name: 'intro', type: 'textarea', defaultValue: 'Walnut, cherry, oak and maple, cut and joined by hand in Grand Rapids. Pick one from the shop, or send me your art and I will build a frame for it.' },
    { name: 'heroImage', type: 'upload', relationTo: 'media', admin: { description: 'Wide photo. Fills the screen behind the headline.' } },
    {
      name: 'process',
      type: 'array',
      label: 'How a frame gets made',
      maxRows: 5,
      defaultValue: [
        { title: 'It starts as rough lumber', body: 'Boards come from a local sawmill, mostly walnut, cherry and red oak. Some still have bark on them.' },
        { title: 'Milled, cut and joined', body: 'Each board is planed, ripped to width and cut into mitered corners that are glued and pinned.' },
        { title: 'Sanded and oiled', body: 'A hand-rubbed oil finish brings out the grain. Small saw marks sometimes stay. That is on purpose.' },
        { title: 'Ready for your wall', body: 'Glazing, backing and hanging hardware go in, and it ships or waits for pickup.' },
      ],
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    { name: 'customHeadline', type: 'text', defaultValue: 'Have something that needs a frame?' },
    { name: 'customBody', type: 'textarea', defaultValue: 'Prints, canvases, a kid’s drawing, a jersey. Send a photo and the size, and I will reply with a price and a wood recommendation.' },
    { name: 'customImage', type: 'upload', relationTo: 'media' },
  ],
}

import { MOULDS } from './moulds'

const inGroup = (category) => MOULDS.filter((m) => m.category === category).map((m) => m.id)

/** Mould group pages. `label` is used in links and breadcrumbs. */
export const GROUPS = [
  {
    key: 'animals', path: '/animal-painting-moulds/', label: 'Animal moulds', h1: 'Animal painting moulds', color: '#FFC98A',
    title: 'Animal Painting Moulds for Kids | C2 Create & Craft',
    description: 'Paint your own lion, tiger, elephant, penguin, puppy and more. See all 21 animal moulds for kids, with a painting idea for each one.',
    intro: ['From a sleepy koala to a very serious bull, these are the 21 animals waiting for paint. Some sit up tall, some are just a smiling face, and all of them are white until your child decides otherwise.', 'Not sure where to begin? Faces with big shapes, like the lion face, orange cat and octopus, are an easy first go. The tiger and the turtle have more little parts for children who enjoy details.'],
    ids: inGroup('Animals'),
  },
  {
    key: 'vehicles', path: '/vehicle-painting-moulds/', label: 'Vehicle moulds', h1: 'Car, train and plane moulds', color: '#F9B9D3',
    title: 'Car, Train & Plane Painting Moulds | C2 Create & Craft',
    description: 'Paint your own race car, bus, jeep, train or airplane. See all 10 vehicle moulds for kids, with a painting idea for each one.',
    intro: ['Ten things that go: a bus, a jeep, two trains, three racers, an airplane and a couple of family cars. If your child lines up toy cars on the floor, start here.', 'Cars and buses have wide, flat sides, which makes them good for stripes, numbers and patterns. The steam engine has many small parts and suits a patient painter.'],
    ids: inGroup('Vehicles'),
  },
  {
    key: 'space', path: '/space-painting-moulds/', label: 'Space moulds', h1: 'Space painting moulds', color: '#A9D8FA',
    title: 'Space Painting Moulds for Kids | C2 Create & Craft',
    description: 'Paint your own rocket, astronaut, Earth and UFO. See the four space moulds for kids, with a painting idea for each one.',
    intro: ['A rocket, an astronaut, planet Earth and one mysterious UFO. Together they make a small space scene for a shelf or a school table.', 'Paint all four as a set and keep one colour the same on each, such as a yellow star or a red stripe. They will look like they belong to the same mission.'],
    ids: inGroup('Space'),
  },
  {
    key: 'fruits', path: '/fruit-painting-moulds/', label: 'Fruit moulds', h1: 'Fruit painting moulds', color: '#A8E0B4',
    title: 'Fruit Painting Moulds for Kids | C2 Create & Craft',
    description: 'Paint your own pineapple, strawberry, watermelon, grapes and more. See all 8 fruit moulds for kids, with a painting idea for each one.',
    intro: ['Eight fruits with simple, friendly shapes. Younger children often know exactly what colour a fruit should be, so they can start painting without asking for help.', 'Fruit is also a nice way to practise mixing. Red and yellow make the orange, blue and red make the grapes, and a little white turns red into watermelon pink.'],
    ids: inGroup('Fruits'),
  },
  {
    // Two moulds only: stays out of search until there is more to show. Remove `thin` then.
    key: 'fantasy', path: '/unicorn-dinosaur-moulds/', label: 'Unicorn and dinosaur', h1: 'Unicorn and dinosaur moulds', color: '#D9BDF3', thin: true,
    title: 'Unicorn & Dinosaur Painting Moulds | C2 Create & Craft',
    description: 'Paint your own unicorn or dinosaur. See both fantasy moulds for kids, with a painting idea for each one.',
    intro: ['Two favourites that need no introduction. One dreams of rainbows and the other stomps.'],
    ids: inGroup('Fantasy'),
  },
]

export const HUB = {
  key: 'all', path: '/painting-moulds/', label: 'All moulds', h1: 'Paint your own moulds',
  title: 'Paint Your Own Moulds: All 45 Designs | C2 Create & Craft',
  description: 'All 45 paint-your-own moulds for kids in one place: animals, cars, trains, space, fruits, a unicorn and a dinosaur. Order on WhatsApp.',
  intro: ['Every mould starts out plain white. Your child picks a favourite, chooses the colours and turns it into something that is theirs.', 'There are 45 designs in five groups. Open a group to see each mould up close with an idea for painting it.'],
}

export const GIFTS = {
  key: 'gifts', path: '/return-gifts/', label: 'Return gifts', h1: 'Return gifts kids can paint',
  title: 'DIY Return Gifts for Kids’ Birthdays | C2 Create & Craft',
  description: 'Birthday return gifts that children paint themselves. Match moulds to your party theme, count your guests and order on WhatsApp.',
  intro: ['A return gift is often forgotten by the next morning. A mould is different, because the fun starts after the party, when each child sits down to paint their own.', 'You can also set out the moulds during the party as an activity, and let everyone carry home what they made.'],
  themesTitle: 'Match the moulds to your party theme',
  themes: [
    { title: 'Jungle party', text: 'One animal for each guest, so nobody has to share the lion.', ids: ['lion', 'tiger', 'monkey', 'elephant'] },
    { title: 'Space party', text: 'Rockets and astronauts for the crew, and a UFO for the birthday child.', ids: ['rocket', 'astronaut', 'ufo', 'earth'] },
    { title: 'Racing party', text: 'Racers in three shapes, ready for stripes and numbers.', ids: ['red-racer', 'orange-racer', 'blue-race-car', 'red-jeep'] },
    { title: 'Fruit party', text: 'Bright, simple shapes that suit the smallest guests.', ids: ['strawberry', 'pineapple', 'watermelon', 'orange-slice'] },
    { title: 'Magic party', text: 'Unicorns for some, dinosaurs for others.', ids: ['unicorn', 'dinosaur', 'octopus', 'purple-elephant'] },
  ],
  planTitle: 'How to order for a party',
  plan: [
    { title: 'Count the children', text: 'Add one or two extra for brothers, sisters and surprise guests.' },
    { title: 'Choose the moulds', text: 'Give everyone the same one, or mix designs from a theme. Set the quantity for each in My Kit.' },
    { title: 'Send us your list on WhatsApp', text: 'Tell us your party date in the same chat, and ask about price and availability for your quantity.' },
  ],
}

export const GUIDE = {
  key: 'guide', path: '/how-to-paint-moulds/', label: 'How to paint a mould', h1: 'How to paint a mould with kids',
  title: 'How to Paint Moulds with Kids: Easy Steps | C2 Create & Craft',
  description: 'A simple guide to painting moulds with children: set up the table, start with big shapes, let it dry, add details and fix mistakes.',
  intro: ['Painting a small mould is an easy afternoon project. It goes best when nobody is in a hurry and the table is ready before the lids come off.'],
  needTitle: 'What to put on the table',
  need: ['The mould your child has picked', 'Paints, with a plate for mixing', 'One wide brush and one thin brush', 'Two cups of water, one for rinsing and one that stays clean', 'An old cloth and some newspaper for the table', 'An old T-shirt or an apron'],
  stepsTitle: 'Paint it in six steps',
  steps: [
    { title: 'Cover the table', text: 'Spread newspaper over a wide area, and wipe any dust off the mould with a dry cloth.', id: 'puppy' },
    { title: 'Plan the colours', text: 'Ask your child to point at each part and name its colour. You can try the idea on screen first in our Paint Studio.', id: 'turtle' },
    { title: 'Start with the biggest shapes', text: 'Use the wide brush for the body. Two thin coats look smoother than one thick coat.', id: 'elephant' },
    { title: 'Let it dry', text: 'Wait until the paint no longer feels cool or sticky. This stops the next colour from smudging into the first.', id: 'penguin' },
    { title: 'Add the small details', text: 'Switch to the thin brush for eyes, stripes and dots. A toothpick or cotton bud works well for tiny spots.', id: 'tiger' },
    { title: 'Leave it overnight', text: 'Let the finished mould dry fully before anyone plays with it, then find it a place on the shelf.', id: 'lion' },
  ],
  helpTitle: 'If something goes wrong',
  help: [
    { title: 'The paint went over the line', text: 'Let it dry, then paint over it with the right colour. Wet paint only spreads further.' },
    { title: 'The colours turned brown', text: 'Rinse the brush and change the water. Mixing too many colours at once always ends in brown.' },
    { title: 'My child wants to start again', text: 'Let everything dry, cover it with white or a light colour, and have another go.' },
  ],
  care: 'Paints and small pieces are best used with a grown-up nearby. If you are not sure which paint to use with a mould, ask us on WhatsApp.',
}

export const FAQ_PAGE = {
  key: 'faq', path: '/faq/', label: 'Questions and answers',
  title: 'Questions About Our Painting Moulds | C2 Create & Craft',
  description: 'How to choose moulds, order on WhatsApp, ask for prices and try painting online with C2 Create & Craft, a DIY art and craft brand for kids.',
}

/** Footer links on every page. */
export const SITE_LINKS = [HUB, ...GROUPS, GIFTS, GUIDE, FAQ_PAGE].map(({ path, label }) => ({ path, label }))

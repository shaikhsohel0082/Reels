// Everything you need to change is in this file. The names and details below are samples.
export default {
  bride: {
    name: 'Ayesha',
    fullName: 'Ayesha Siddiqui',
    parents: 'Mr Imran and Mrs Sana Siddiqui',
    costume: 'A henna red pishwas with gold zari, and a pistachio dupatta.',
    photo: '',            // for example 'assets/bride.jpg'. Leave empty to show the drawn costume
    skin: '#d9a582',      // the hand in the first scene
    dress: '#7d1f26',     // sleeve and drawn costume
    dupatta: '#a9bf86',
  },
  groom: {
    name: 'Zayn',
    fullName: 'Zayn Ahmed Khan',
    parents: 'Mr Farhan and Mrs Nadia Khan',
    costume: 'An ivory sherwani with tone-on-tone embroidery, and a deep green shawl.',
    photo: '',
    skin: '#bd8761',
    dress: '#efe7d3',
    shawl: '#3f5a35',
  },
  // Keep the +05:30 (India). Use your own offset if the event is somewhere else.
  starts: '2027-03-27T17:00:00+05:30',
  ends: '2027-03-27T21:30:00+05:30',
  timeZone: 'Asia/Kolkata',
  hijriDate: '',          // leave empty to work it out (Umm al-Qura). Your local date may differ by a day
  venue: { name: 'Noor Gardens', address: '12 Lake View Road, Banjara Hills, Hyderabad' },
  programme: [
    ['5:00 pm', 'Guests arrive', 'Sharbat and dates in the garden.'],
    ['5:30 pm', 'Recitation of the Qur’an', 'Followed by a short dua for the couple.'],
    ['5:50 pm', 'The rings', 'The two mothers give the rings.'],
    ['6:30 pm', 'Maghrib prayer', 'In congregation at the venue.'],
    ['7:15 pm', 'Dinner', 'Halal, with vegetarian dishes too.'],
  ],
  goodToKnow: [
    ['Seating', 'Ladies and gentlemen have separate seating, with a family area in between.'],
    ['Prayer', 'Prayer rooms and wudu areas for men and women are next to the main hall.'],
    ['Photos', 'Please ask before you photograph the family, and keep the couple’s photos off social media.'],
    ['Gifts', 'Your dua is the only gift they ask for.'],
  ],
  whatsapp: '910000000000',   // the number that gets the replies: country code first, digits only
  replyBy: '13 March 2027',
};

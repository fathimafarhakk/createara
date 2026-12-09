/**
 * Create Ara — Central Data & Easy Configuration
 * Edit TEAM_MEMBERS or APP_CONFIG here without touching the layout or logic.
 */

window.CREATE_ARA_DATA = (() => {
  const APP_CONFIG = {
    siteName: 'Create Ara',
    malayalamName: 'അറ',
    logoPath: 'images/createara.png',
    supabaseUrl: 'https://dcfjaxkxtnxtbdfykkiy.supabase.co',
    supabaseKey: 'sb_publishable_BXitIPckrCJmvxL3zBjsUQ_T1MBTYwP',
    storageBucket: 'creations',
    // Fixed internal Team Admin account email (password is verified server-side by Supabase Auth)
    adminEmail: 'admin@createara.local',
    // Instant publishing enabled without admin approval
    defaultRequireApproval: false,
    // Privileged admin operations remain disabled until server-side auth is added
    adminEnabled: false,
    welcomeAutoCloseMs: 4000
  };

  // Exact category order matching the hero craft list
  const CATEGORIES = [
    { id: 'all', label: 'All Crafts' },
    { id: 'Pipe Cleaner', label: 'Pipe Cleaner' },
    { id: 'Vision Board', label: 'Vision Board' },
    { id: 'Crochet', label: 'Crochet' },
    { id: 'Clay Model', label: 'Clay Model' },
    { id: 'Paper Craft', label: 'Paper Craft' },
    { id: 'Doodle', label: 'Doodle' },
    { id: 'Painting', label: 'Painting' },
    { id: 'Embroidery', label: 'Embroidery' },
    { id: 'Mehandi', label: 'Mehandi' }
  ];

  /**
   * CORE TEAM LIST
   * Edit roles, bios, or add new members right here without changing any HTML.
   */
  const TEAM_MEMBERS = [
    {
      id: 'minha',
      name: 'Minha Fathima Allippara',
      qualification: 'B.Com CA',
      role: 'Mentor',
      instagram: 'https://www.instagram.com/minha_fathima06?hvrq=MTBmM21nYmVmdjlheA==',
      photo: 'images/team/minha.jpg',
      bio: '“I dream of a space where we create together and make memories along the way.”',
      tilt: '-2deg',
      accent: 'coral'
    },
    {
      id: 'safwana',
      name: 'Safwana C',
      qualification: 'B.Com CA',
      role: 'Mentor',
      instagram: 'https://www.instagram.com/saafff.__?jplx=cThzNWppa2RuczFm',
      photo: 'images/team/safwana.jpg',
      bio: '“A creative mind, always exploring new ideas and finding joy in creating.”',
      tilt: '1.8deg',
      accent: 'sage'
    },
    {
      id: 'fathima',
      name: 'Fathima Liya M',
      qualification: 'B.Com CA',
      role: 'Mentor',
      instagram: 'https://www.instagram.com/_li_yaa.__?gwpx=MXMyejZjeXZ2bWxkMw==',
      photo: 'images/team/fathima.jpg',
      bio: '“Doing what makes my soul happy 😊”',
      tilt: '-1.5deg',
      accent: 'peach'
    }
  ];

  /**
   * Sample starter creations (hand-drawn vector craft cards, zero AI photos).
   * Makers' uploaded photos appear right alongside these, or an admin can clear
   * sample posts in one click from the Team Admin panel.
   */
  const SAMPLE_CREATIONS = [
    {
      id: 'sample-1',
      isSample: true,
      title: 'Sunflower Granny Square Tote',
      creatorName: 'Amina K',
      socialHandle: '@aminastitches',
      creatorAvatar: '',
      category: 'Crochet',
      description: 'Twelve sunny granny squares joined with a sage moss border and sturdy cotton straps for market mornings.',
      materials: '4-ply combed cotton yarn, 3.5mm bamboo hook, tapestry needle',
      tags: [],
      timeTaken: '9 hours over a weekend',
      howIMadeIt: 'Crocheted twelve 4-round squares first, blocked them lightly with steam, then used a flat slip-stitch join so the seams sit soft and tidy.',
      images: [],
      sampleTheme: 'crochet-sunflower',
      aspectRatio: 'tall',
      likes: 42,
      featured: true,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 18,
      comments: [
        {
          id: 'c-101',
          author: 'Neha R',
          text: 'The sage border makes the petals pop so warmly!',
          createdAt: Date.now() - 1000 * 60 * 60 * 10
        },
        {
          id: 'c-102',
          author: 'Riya Thomas',
          text: 'Flat slip-stitch join is genius—looks super neat.',
          createdAt: Date.now() - 1000 * 60 * 60 * 5
        }
      ]
    },
    {
      id: 'sample-2',
      isSample: true,
      title: 'Pastel Tulip Pipe Cleaner Bouquet',
      creatorName: 'Hana M',
      socialHandle: '@hanacrafts',
      creatorAvatar: '',
      category: 'Pipe Cleaner',
      description: 'Twisted fuzzy coral and cream chenille stems wrapped into soft tulip blooms that never wilt.',
      materials: 'Pastel chenille stems (pipe cleaners), floral tape, kraft wrapping paper',
      tags: [],
      timeTaken: '2 hours',
      howIMadeIt: 'Bent six coral stems into cupped petal loops around a sage center bud, then wrapped the stems together with floral tape.',
      images: [],
      sampleTheme: 'pipe-cleaner',
      aspectRatio: 'portrait',
      likes: 36,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
      comments: []
    },
    {
      id: 'sample-3',
      isSample: true,
      title: 'Cozy Studio Goals Vision Board',
      creatorName: 'Nadia P',
      socialHandle: '@nadiasboards',
      creatorAvatar: '',
      category: 'Vision Board',
      description: 'Collage board layered with magazine cutouts, pressed leaf stickers, hand-lettered affirmations, and washi tape.',
      materials: 'Cork sheet, cardstock scraps, washi tape, brush pens',
      tags: [],
      timeTaken: '1.5 hours',
      howIMadeIt: 'Arranged warm palette swatches first as anchors, then pinned tiny hand-written goals around the center.',
      images: [],
      sampleTheme: 'vision-board',
      aspectRatio: 'landscape',
      likes: 29,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 32,
      comments: []
    },
    {
      id: 'sample-4',
      isSample: true,
      title: 'Wildflower Hoop Embroidery',
      creatorName: 'Meera Nair',
      socialHandle: '@meerahoops',
      creatorAvatar: '',
      category: 'Embroidery',
      description: 'French knots, lazy daisies, and stem stitches on unbleached linen inspired by monsoon garden blooms.',
      materials: 'Unbleached linen fabric, 6-strand embroidery floss, 6-inch beechwood hoop',
      tags: [],
      timeTaken: '5 evenings',
      howIMadeIt: 'Sketched loose stems with a water-soluble pen, stitched the foliage in two strands first, then layered 3-strand coral and marigold buds.',
      images: [],
      sampleTheme: 'embroidery-hoop',
      aspectRatio: 'square',
      likes: 34,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 40,
      comments: [
        {
          id: 'c-103',
          author: 'Diya V',
          text: 'Such cozy texture on the linen!',
          createdAt: Date.now() - 1000 * 60 * 60 * 20
        }
      ]
    },
    {
      id: 'sample-5',
      isSample: true,
      title: 'Tea & Sketchbook Margin Doodles',
      creatorName: 'Zara F',
      socialHandle: '@zara.inks',
      creatorAvatar: '',
      category: 'Doodle',
      description: 'Tiny teacup characters, potted ferns, and cosy corner lamps drawn with waterproof fineliner and warm wash.',
      materials: '160gsm cold-press sketchbook, 0.3mm pigment fineliner, ochre brush pen',
      tags: [],
      timeTaken: '45 minutes',
      howIMadeIt: 'Started with one mug in the middle and let each doodle connect around it while listening to rain outside.',
      images: [],
      sampleTheme: 'doodle-page',
      aspectRatio: 'portrait',
      likes: 28,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 52,
      comments: []
    },
    {
      id: 'sample-6',
      isSample: true,
      title: 'Pressed-Leaf Handmade Paper Journal',
      creatorName: 'Amina K',
      socialHandle: '@aminastitches',
      creatorAvatar: '',
      category: 'Paper Craft',
      description: 'Coptic-stitched mini journal with recycled deckle-edge paper and dried bougainvillea petals pressed into the cover.',
      materials: 'Recycled cotton rag paper, waxed linen thread, PVA glue, dried petals',
      tags: [],
      timeTaken: '4 hours',
      howIMadeIt: 'Folded four signatures of 6 sheets each, punched awl holes using a cardboard jig, and stitched with waxed thread.',
      images: [],
      sampleTheme: 'paper-journal',
      aspectRatio: 'landscape',
      likes: 23,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 70,
      comments: []
    },
    {
      id: 'sample-7',
      isSample: true,
      title: 'Terracotta Pinch-Pot Planter Trio',
      creatorName: 'Devika S',
      socialHandle: '@claybydevika',
      creatorAvatar: '',
      category: 'Clay Model',
      description: 'Three hand-pinched air-dry clay planters painted in muted sage stripes and sealed for tiny succulents.',
      materials: 'Air-dry terracotta clay, matte acrylics, waterproof satin sealer',
      tags: [],
      timeTaken: '2 days (including drying)',
      howIMadeIt: 'Pinched even walls from palm-sized balls, smoothed with a damp sponge, let dry 36 hours, then hand-painted botanical bands.',
      images: [],
      sampleTheme: 'clay-pots',
      aspectRatio: 'square',
      likes: 31,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 96,
      comments: [
        {
          id: 'c-104',
          author: 'Hana M',
          text: 'Love the little uneven handmade rims—so charming!',
          createdAt: Date.now() - 1000 * 60 * 60 * 48
        }
      ]
    },
    {
      id: 'sample-8',
      isSample: true,
      title: 'Backwater Sunset Gouache Study',
      creatorName: 'Rohan V',
      socialHandle: '@rohanpaints',
      creatorAvatar: '',
      category: 'Painting',
      description: 'Small postcard gouache painting capturing coconut palms and coral reflections on calm evening water.',
      materials: '300gsm cotton postcard, matte gouache, flat 1/2" wash brush',
      tags: [],
      timeTaken: '1.5 hours',
      howIMadeIt: 'Blocked in the sky gradient wet-on-wet first, let it go velvety matte, then painted dark chocolate silhouettes in one confident pass.',
      images: [],
      sampleTheme: 'painting-sunset',
      aspectRatio: 'landscape',
      likes: 37,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 120,
      comments: []
    },
    {
      id: 'sample-9',
      isSample: true,
      title: 'Floral Mandala Palm Mehandi',
      creatorName: 'Fiza R',
      socialHandle: '@hennabyfiza',
      creatorAvatar: '',
      category: 'Mehandi',
      description: 'Delicate lotus petals, leafy vines, and fine finger-tip lace drawn with homemade organic henna paste.',
      materials: 'Organic Sojat henna cone, eucalyptus essential oil',
      tags: [],
      timeTaken: '50 minutes',
      howIMadeIt: 'Anchored a centered lotus mandala on the palm first, then flowed thin vine trails up the index and middle fingers.',
      images: [],
      sampleTheme: 'mehandi-mandala',
      aspectRatio: 'tall',
      likes: 39,
      featured: false,
      status: 'approved',
      createdAt: Date.now() - 1000 * 60 * 60 * 140,
      comments: []
    }
  ];

  return {
    APP_CONFIG,
    CATEGORIES,
    TEAM_MEMBERS,
    SAMPLE_CREATIONS
  };
})();

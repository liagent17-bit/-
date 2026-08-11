import { Location, MealOption } from '../types';

export const ALBAHA_LOCATIONS: Location[] = [
  {
    id: 'raghadan_forest',
    name: 'Raghadan Forest Park',
    arabicName: 'غابة رغدان',
    category: 'nature',
    lat: 20.0289,
    lng: 41.4468,
    area: 'مدينة الباحة',
    description: 'أشهر غابات منطقة الباحة، تمتاز بأشجار العرعر الكثيفة والإطلالات الساحرة على العقاب والوديان والطقس الضبابي العليل.',
    openingTime: '06:00',
    closingTime: '23:30',
    estimatedVisitDuration: 120,
    price: 0,
    priceStatus: 'confirmed',
    imageUrl: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=800&q=80',
    visualFeatures: {
      greenDensity: 'كثافة خضراء عالية (عرعر)',
      seating: 'مقاعد وظلال متوفرة',
      noiseIsolation: 'انتعاش وهدوء الجبل',
      slope: 'مسار مشي خفيف'
    },
    stickers: ['غابة رغدان 🌲', 'ضباب وسحاب ☁️', 'Vibes ✨'],
    experiences: [
      {
        id: 'raghadan_zipline',
        locationId: 'raghadan_forest',
        name: 'Raghadan Zipline',
        arabicName: 'زيبلاين غابة رغدان (الانزلاق الحر)',
        category: 'activity',
        durationMinutes: 35,
        price: 75,
        priceStatus: 'confirmed',
        description: 'تجربة حماسية للانزلاق الجوي بين قمم الأشجار والإطلالات الجبلية بطول يزيد عن 600 متر.',
        tags: ['مغامرة', 'إثارة', 'عائلات']
      },
      {
        id: 'raghadan_forest_walk',
        locationId: 'raghadan_forest',
        name: 'Forest Canopy Walk',
        arabicName: 'ممشى غابة رغدان المطاطي',
        category: 'nature',
        durationMinutes: 45,
        price: 0,
        priceStatus: 'confirmed',
        description: 'مسار مخصص للمشي والاسترخاء تحت ظلال أشجار العرعر والمعمورة بالضباب الطبيعي.',
        tags: ['طبيعة', 'مشي', 'استرخاء']
      },
      {
        id: 'raghadan_viewpoint',
        locationId: 'raghadan_forest',
        name: 'Raghadan Panoramic Viewpoint',
        arabicName: 'المطل البانورامي برغدان',
        category: 'viewpoint',
        durationMinutes: 25,
        price: 0,
        priceStatus: 'confirmed',
        description: 'شرفة مرتفعة تطل مباشرة على انحدارات جبال تهامة والغيم المنساب.',
        tags: ['مطل', 'تصوير', 'مناظر']
      },
      {
        id: 'raghadan_cliff_cafe',
        locationId: 'raghadan_forest',
        name: 'Raghadan Cliffside Specialty Cafe',
        arabicName: 'مقهى كليف رغدان داخل الغابة',
        category: 'cafe',
        durationMinutes: 40,
        price: 35,
        priceStatus: 'estimated',
        description: 'قهوة مختصة وجلسات مفتوحة على حافة الجبل وسط الضباب.',
        tags: ['قهوة مختصة', 'جلسات جبلية']
      }
    ]
  },
  {
    id: 'dhee_ayn_village',
    name: 'Dhee Ayn Heritage Village',
    arabicName: 'قرية ذي عين التراثية',
    category: 'heritage',
    lat: 19.9298,
    lng: 41.4429,
    area: 'المخواة / تهامة الباحة',
    description: 'قرية أثرية مبنية على قمة جبل من الموز الأبيض الحجري، تعود لأكثر من 400 عام ومحاطة بمزارع الموز والشذى وشلال العين العذبة.',
    openingTime: '08:00',
    closingTime: '18:30', // Sunset hard constraint
    estimatedVisitDuration: 110,
    price: 20,
    priceStatus: 'confirmed',
    isMountainRoute: true, // Reached via Aqabat Dhee Ayn
    imageUrl: 'https://images.unsplash.com/photo-1578898835028-267b093feb71?auto=format&fit=crop&w=800&q=80',
    visualFeatures: {
      greenDensity: 'كثيفة جداً (مزارع موز)',
      waterPresence: 'شلال عين عذبة',
      seating: 'جلسات تراثية مظللة',
      noiseIsolation: 'هدوء أصيل بين الجبال',
      slope: 'أزقة ومسارات مدرجة'
    },
    stickers: ['قرية ذي عين 🏰', 'شلال الموز 🍌', 'تراث 400 عام 📜'],
    experiences: [
      {
        id: 'dhee_ayn_tour',
        locationId: 'dhee_ayn_village',
        name: 'Heritage Village Guided Walk',
        arabicName: 'جولة بين مباني القرية الأثرية وشلال الموز',
        category: 'heritage',
        durationMinutes: 60,
        price: 20,
        priceStatus: 'confirmed',
        description: 'استكشاف الأزقة الحجرية والمباني المتعددة الأدوار وسريان العين المائية.',
        tags: ['تراث', 'تاريخ', 'تصوير']
      },
      {
        id: 'dhee_ayn_banana_farm',
        locationId: 'dhee_ayn_village',
        name: 'Dhee Ayn Banana & Kadi Plantation',
        arabicName: 'مزارع الموز والادي والريحان',
        category: 'nature',
        durationMinutes: 30,
        price: 0,
        priceStatus: 'confirmed',
        description: 'جولة في المزارع التراثية وشراء الموز البلدي العطري والنباتات العطرية.',
        tags: ['مزارع', 'منتجات محلية']
      },
      {
        id: 'dhee_ayn_heritage_cafe',
        locationId: 'dhee_ayn_village',
        name: 'Dhee Ayn Terrace Cafe',
        arabicName: 'مقهى المطل التراثي بذي عين',
        category: 'cafe',
        durationMinutes: 30,
        price: 25,
        priceStatus: 'estimated',
        description: 'جلسات تقليدية تطل على القرية البيضاء والمزارع الخضراء مع الشاي والقهوة السعودية.',
        tags: ['جلسات تراثية', 'قهوة']
      }
    ]
  },
  {
    id: 'makhamaya_resort',
    name: 'Makamaya Resort',
    arabicName: 'منتجع ماكامايا',
    category: 'resort',
    lat: 20.0820,
    lng: 41.4210,
    area: 'شمال الباحة / بني سار',
    description: 'منتجع سياحي بالباحة يتضمن كافيه ومطل جبلي، منطقة تفاعل مع الغزلان، وغرف إقامة راقية (ملاحظة: لا يخدم وجبات العشاء).',
    openingTime: '09:00',
    closingTime: '23:00',
    estimatedVisitDuration: 90,
    price: 50,
    priceStatus: 'confirmed',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    visualFeatures: {
      greenDensity: 'طبيعة جبلية متناسقة',
      seating: 'جلسات فاخرة ومطلات جبلية',
      noiseIsolation: 'عزلة فائقة عن الضوضاء',
      slope: 'مسار مستوي ومريح'
    },
    stickers: ['منتجع ماكامايا 🦌', 'كافيه ومطل ☕', 'منطقة غزلان ✨', 'غرف المنتجع 🏨'],
    experiences: [
      {
        id: 'makhamaya_view_cafe',
        locationId: 'makhamaya_resort',
        name: 'Makamaya Cafe & Viewpoint',
        arabicName: 'كافيه ومطل منتجع ماكامايا',
        category: 'cafe',
        durationMinutes: 45,
        price: 40,
        priceStatus: 'confirmed',
        description: 'مشروبات مختصة وقهوة أمام مطل بانورامي مفتوح على جبال الباحة.',
        tags: ['كافيه', 'مطل جبلي', 'قهوة']
      },
      {
        id: 'makhamaya_deer_park',
        locationId: 'makhamaya_resort',
        name: 'Deer Area Interaction',
        arabicName: 'منطقة تفاعل وإطعام الغزلان',
        category: 'activity',
        durationMinutes: 30,
        price: 30,
        priceStatus: 'confirmed',
        description: 'تفاعل مباشر وإطعام الغزلان والتقاط الصور معها.',
        tags: ['منطقة غزلان', 'حيوانات', 'عائلات']
      },
      {
        id: 'makhamaya_rooms',
        locationId: 'makhamaya_resort',
        name: 'Makamaya Resort Rooms',
        arabicName: 'غرف منتجع ماكامايا للإقامة',
        category: 'resort',
        durationMinutes: 30,
        price: 0,
        priceStatus: 'confirmed',
        description: 'غرف وإقامة منتجع ماكامايا ذات الإطلالات الجبلية المباشرة.',
        tags: ['غرف المنتجع', 'إقامة']
      }
    ]
  },
  {
    id: 'kharrara_waterfall',
    name: 'Kharrara Waterfall & Valley',
    arabicName: 'شلال ووادي الخرارة',
    category: 'nature',
    lat: 20.1250,
    lng: 41.3850,
    area: 'بني حسن / الباحة',
    description: 'وادي شجري ينساب منه شلال طبيعي رائع تحيط به الصخور الملساء والغابات الخضراء.',
    openingTime: '06:00',
    closingTime: '19:00',
    estimatedVisitDuration: 75,
    price: 0,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'kharrara_hike',
        locationId: 'kharrara_waterfall',
        name: 'Waterfall Valley Hike',
        arabicName: 'مسار المشي المحاذي للمجرى المائي',
        category: 'nature',
        durationMinutes: 50,
        price: 0,
        priceStatus: 'confirmed',
        description: 'المشي بين جدران الوادي والاستمتاع بصوت خرير المياه المناسب لعشاق الطبيعة.',
        tags: ['طبيعة', 'شلال', 'مشي']
      }
    ]
  },
  {
    id: 'bin_raqosh_castle',
    name: 'Bin Raqosh Historical Castle',
    arabicName: 'قصر بن رقوش التاريخي',
    category: 'heritage',
    lat: 20.0550,
    lng: 41.4680,
    area: 'بني سار / الباحة',
    description: 'قصر تاريخي بني عام 1249هـ يعتبر تحفة معمارية في البناء بالحجر والخشبيات العتيقة ويتضمن متاحف ومعارض.',
    openingTime: '09:00',
    closingTime: '21:00',
    estimatedVisitDuration: 60,
    price: 15,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'bin_raqosh_museum',
        locationId: 'bin_raqosh_castle',
        name: 'Bin Raqosh Castle Heritage Tour',
        arabicName: 'جولة القصر والجامع التاريخي والمجلس',
        category: 'heritage',
        durationMinutes: 50,
        price: 15,
        priceStatus: 'confirmed',
        description: 'التعرف على تاريخ المنطقة، العمارة البدوية الجبلية، ومقتنيات القصر.',
        tags: ['تاريخ', 'متحف', 'عمارة']
      }
    ]
  },
  {
    id: 'prince_hussam_park',
    name: 'Prince Hussam Park & Viewpoint',
    arabicName: 'منتزه الأمير حسام برغدان والقيم',
    category: 'viewpoint',
    lat: 20.0150,
    lng: 41.4550,
    area: 'مدينة الباحة',
    description: 'منتزه حديث بمسطحات خضراء واسعة، بحيرة صناعية، شلال الجبل، وإطلالة ساحرة على المدينة.',
    openingTime: '00:00',
    closingTime: '23:59',
    estimatedVisitDuration: 60,
    price: 0,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'hussam_fountain_walk',
        locationId: 'prince_hussam_park',
        name: 'Lake & Waterfall Promenade',
        arabicName: 'ممشى البحيرة وشلال الجبل',
        category: 'viewpoint',
        durationMinutes: 40,
        price: 0,
        priceStatus: 'confirmed',
        description: 'استرخاء ومشي عائلي حول البحيرة والشلالات المضاءة ليلاً.',
        tags: ['عائلات', 'مطل', 'استرخاء']
      }
    ]
  },
  {
    id: 'matcha_purple_arrow',
    name: 'Matcha Purple Arrow Cafe',
    arabicName: 'مقهى ماتشا ببل أرو (Purple Arrow)',
    category: 'cafe',
    lat: 20.0180,
    lng: 41.4610,
    area: 'وسط الباحة',
    description: 'مقهى عصري ومتخصص في إعداد الماتشا اليابانية الفاخرة والمشروبات المبتكرة بالباحة.',
    openingTime: '08:00',
    closingTime: '01:00',
    estimatedVisitDuration: 45,
    price: 30,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'matcha_tasting',
        locationId: 'matcha_purple_arrow',
        name: 'Specialty Matcha & Dessert Experience',
        arabicName: 'تجربة الماتشا المختصة والحلى العصري',
        category: 'cafe',
        durationMinutes: 40,
        price: 35,
        priceStatus: 'confirmed',
        description: 'تذوق الماتشا الباردة بالسرير المفضل مع الكيك والحلى المبتكر.',
        tags: ['ماتشا', 'قهوة', 'حلى']
      }
    ]
  },
  {
    id: 'traditional_heritage_restaurant',
    name: 'Al-Baha Heritage Traditional Dining',
    arabicName: 'مطعم القرية التراثية (دغابيس وعصيدة)',
    category: 'restaurant',
    lat: 20.0110,
    lng: 41.4720,
    area: 'وسط مدينة الباحة',
    description: 'المطعم الشعبي الأول بالمنطقة لإعداد المأكولات التراثية الأصيلة كالدغابيس، العصيدة بالمرق، والخبز الميفى.',
    openingTime: '12:30',
    closingTime: '23:00',
    estimatedVisitDuration: 65,
    price: 55,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'daghagheed_feast',
        locationId: 'traditional_heritage_restaurant',
        name: 'Authentic Daghagheed & Aseeda Lunch',
        arabicName: 'وجبة غداء تراثية بالدغابيس والعصيدة واللحم البلدي',
        category: 'restaurant',
        durationMinutes: 60,
        price: 60,
        priceStatus: 'confirmed',
        description: 'أكلة الأجداد الشهيرة في الباحة المطهوة بالطريقة التقليدية.',
        tags: ['أكل شعبي', 'دغابيس', 'عصيدة']
      }
    ]
  },
  {
    id: 'jabal_shada_ala',
    name: 'Jabal Shada Al-Ala Nature Reserve',
    arabicName: 'جبل شداء الأعلى والكهوف السكنية',
    category: 'nature',
    lat: 19.8510,
    lng: 41.3120,
    area: 'المخواة / جبل شداء',
    description: 'جبل غوانيتي عجيب يضم تشكيلات صخرية وكهوفاً تم تحويلها إلى منتجعات وجلسات فريدة بين الغيوم.',
    openingTime: '07:00',
    closingTime: '18:00',
    estimatedVisitDuration: 120,
    price: 40,
    priceStatus: 'estimated',
    isMountainRoute: true,
    experiences: [
      {
        id: 'shada_cave_tour',
        locationId: 'jabal_shada_ala',
        name: 'Granite Caves & Geology Walk',
        arabicName: 'استكشاف الجيولوجيا والكهوف الصخرية الفريدة',
        category: 'heritage',
        durationMinutes: 75,
        price: 35,
        priceStatus: 'estimated',
        description: 'جولة بين المنازل المنحوتة في الصخر والنباتات النادرة كالبن الشدوي.',
        tags: ['جيولوجيا', 'كهوف', 'مغامرة']
      }
    ]
  },
  {
    id: 'albaha_mall',
    name: 'Al-Baha Mall & Shopping Hub',
    arabicName: 'الباحة مول للتسوق والترفيه',
    category: 'shopping',
    lat: 20.0310,
    lng: 41.4810,
    area: 'طريق الملك عبدالعزيز',
    description: 'المجمع التجاري الأبرز بالمدينة، يحتضن العلامات التجارية، المطاعم، ومنطقة ألعاب الأطفال.',
    openingTime: '09:30',
    closingTime: '23:30',
    estimatedVisitDuration: 75,
    price: 0,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'mall_shopping_tour',
        locationId: 'albaha_mall',
        name: 'Mall Shopping & Kids Zone',
        arabicName: 'جولة تسوق وترفيه عائلي بالمول',
        category: 'shopping',
        durationMinutes: 60,
        price: 0,
        priceStatus: 'confirmed',
        description: 'تسوق وشراء المستلزمات والهدايا مع خيارات المطاعم العالمية.',
        tags: ['تسوق', 'عائلات', 'ترفيه']
      }
    ]
  },
  {
    id: 'honey_heritage_market',
    name: 'Al-Baha Honey & Local Souq',
    arabicName: 'سوق العسل والمنتجات الزراعية التراثية',
    category: 'shopping',
    lat: 20.0140,
    lng: 41.4670,
    area: 'وسط المدينة',
    description: 'سوق متخصص ببيع عسل السدر والطلح الصافي المنتج في مناحل جبال الباحة واللوز والموز البلدي.',
    openingTime: '08:00',
    closingTime: '22:00',
    estimatedVisitDuration: 45,
    price: 0,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'honey_tasting',
        locationId: 'honey_heritage_market',
        name: 'Authentic Al-Baha Honey Tasting',
        arabicName: 'تذوق العسل البلدي الصافي وشراء الهدايا',
        category: 'shopping',
        durationMinutes: 40,
        price: 0,
        priceStatus: 'confirmed',
        description: 'تذوق أصناف العسل الجبلي والشمع وسمن البقر الصافي مع النحالين المحليين.',
        tags: ['عسل بلدي', 'تذوق', 'تسوق']
      }
    ]
  },
  {
    id: 'al_malad_towers',
    name: 'Al-Malad Historical Twin Towers',
    arabicName: 'حصون وقرية الملد التراثية',
    category: 'heritage',
    lat: 19.9880,
    lng: 41.4880,
    area: 'جنوب الباحة / الملد',
    description: 'حصنان توأمان بنيت للمراقبة والدفاع قبل قرون وتعد شاهداً حربياً ومعمارياً مبهراً.',
    openingTime: '08:00',
    closingTime: '19:00',
    estimatedVisitDuration: 45,
    price: 0,
    priceStatus: 'confirmed',
    experiences: [
      {
        id: 'malad_towers_photo',
        locationId: 'al_malad_towers',
        name: 'Historical Forts Walk',
        arabicName: 'جولة الحصون التوأم والتقاط الصور',
        category: 'heritage',
        durationMinutes: 40,
        price: 0,
        priceStatus: 'confirmed',
        description: 'مشاهدة الهندسة المعمارية الحربية الحجرية في جبال السراة.',
        tags: ['حصون', 'تاريخ', 'تصوير']
      }
    ]
  }
];

export const MEAL_OPTIONS: MealOption[] = [
  {
    id: 'meal_breakfast_1',
    type: 'breakfast',
    name: 'Traditional Breakfast at Bait Al-Aseeda',
    arabicName: 'إفطار شعبي في بيت العصيدة والخبز الميفى',
    avgDurationMinutes: 45,
    estimatedPricePerPerson: 30,
    priceStatus: 'confirmed'
  },
  {
    id: 'meal_lunch_1',
    type: 'lunch',
    locationId: 'traditional_heritage_restaurant',
    name: 'Traditional Lunch - Daghagheed Feast',
    arabicName: 'غداء تراثي - مطعم القرية التراثية (دغابيس ولحم)',
    avgDurationMinutes: 60,
    estimatedPricePerPerson: 60,
    priceStatus: 'confirmed',
    fixedTime: '13:30'
  },
  {
    id: 'meal_lunch_2',
    type: 'lunch',
    name: 'Al-Baha Grilled Meats & Mandi',
    arabicName: 'غداء - مطاعم حنيذ ومندي السراة',
    avgDurationMinutes: 50,
    estimatedPricePerPerson: 50,
    priceStatus: 'confirmed'
  },
  {
    id: 'meal_coffee_1',
    type: 'coffee',
    locationId: 'matcha_purple_arrow',
    name: 'Matcha Purple Arrow Speciality Coffee & Tea',
    arabicName: 'استراحة القهوة والماتشا - Purple Arrow',
    avgDurationMinutes: 40,
    estimatedPricePerPerson: 35,
    priceStatus: 'confirmed'
  },
  {
    id: 'meal_dinner_1',
    type: 'dinner',
    locationId: 'raghadan_forest',
    name: 'Dinner at Raghadan Mountain Restaurant',
    arabicName: 'عشاء بإطلالة جبلية في غابة رغدان',
    avgDurationMinutes: 60,
    estimatedPricePerPerson: 70,
    priceStatus: 'estimated'
  }
];

// Matrix for driving distance (km) and driving time (minutes) between Al-Baha locations
// Includes mountain winding factors (e.g., Aqabat Dhee Ayn route takes 35 mins for 22km due to hairpin bends)
export interface TravelRouteInfo {
  distanceKm: number;
  durationMinutes: number;
  isMountainRoute: boolean;
}

const DEFAULT_ROUTE: TravelRouteInfo = {
  distanceKm: 12,
  durationMinutes: 18,
  isMountainRoute: false
};

const ROUTE_MATRIX: Record<string, Record<string, TravelRouteInfo>> = {
  raghadan_forest: {
    dhee_ayn_village: { distanceKm: 24, durationMinutes: 38, isMountainRoute: true }, // Aqabat Dhee Ayn
    makhamaya_resort: { distanceKm: 14, durationMinutes: 18, isMountainRoute: false },
    kharrara_waterfall: { distanceKm: 20, durationMinutes: 28, isMountainRoute: false },
    bin_raqosh_castle: { distanceKm: 8, durationMinutes: 12, isMountainRoute: false },
    prince_hussam_park: { distanceKm: 4, durationMinutes: 8, isMountainRoute: false },
    matcha_purple_arrow: { distanceKm: 6, durationMinutes: 10, isMountainRoute: false },
    traditional_heritage_restaurant: { distanceKm: 7, durationMinutes: 12, isMountainRoute: false },
    jabal_shada_ala: { distanceKm: 42, durationMinutes: 60, isMountainRoute: true },
    albaha_mall: { distanceKm: 9, durationMinutes: 14, isMountainRoute: false },
    honey_heritage_market: { distanceKm: 6, durationMinutes: 10, isMountainRoute: false },
    al_malad_towers: { distanceKm: 15, durationMinutes: 20, isMountainRoute: false }
  },
  dhee_ayn_village: {
    raghadan_forest: { distanceKm: 24, durationMinutes: 38, isMountainRoute: true },
    jabal_shada_ala: { distanceKm: 28, durationMinutes: 42, isMountainRoute: true },
    traditional_heritage_restaurant: { distanceKm: 22, durationMinutes: 35, isMountainRoute: true },
    prince_hussam_park: { distanceKm: 23, durationMinutes: 36, isMountainRoute: true }
  }
};

export function getTravelRoute(fromId: string, toId: string): TravelRouteInfo {
  if (fromId === toId) {
    // Same location stay (e.g. going between experiences inside Raghadan Forest)
    return { distanceKm: 0.2, durationMinutes: 5, isMountainRoute: false };
  }
  if (ROUTE_MATRIX[fromId]?.[toId]) {
    return ROUTE_MATRIX[fromId][toId];
  }
  if (ROUTE_MATRIX[toId]?.[fromId]) {
    return ROUTE_MATRIX[toId][fromId];
  }
  // Standard fallback estimate based on coordinates if no explicit override
  const loc1 = ALBAHA_LOCATIONS.find(l => l.id === fromId);
  const loc2 = ALBAHA_LOCATIONS.find(l => l.id === toId);
  if (!loc1 || !loc2) return DEFAULT_ROUTE;

  const latDiff = Math.abs(loc1.lat - loc2.lat) * 111;
  const lngDiff = Math.abs(loc1.lng - loc2.lng) * 95;
  const directKm = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
  
  // Driving factor in mountain road
  const actualKm = Math.max(3, Math.round(directKm * 1.4));
  const isMountain = loc1.isMountainRoute || loc2.isMountainRoute || actualKm > 20;
  const speedKmh = isMountain ? 38 : 50; // Average mountain speed vs city speed
  const mins = Math.max(8, Math.round((actualKm / speedKmh) * 60) + 5);

  return {
    distanceKm: actualKm,
    durationMinutes: mins,
    isMountainRoute: isMountain
  };
}

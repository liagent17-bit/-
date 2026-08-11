export type PriceStatus = 'confirmed' | 'estimated' | 'unavailable';

export type Category = 
  | 'nature' 
  | 'heritage' 
  | 'activity' 
  | 'resort' 
  | 'restaurant' 
  | 'cafe' 
  | 'shopping' 
  | 'viewpoint';

export interface Experience {
  id: string;
  locationId: string;
  name: string;
  arabicName: string;
  category: Category;
  durationMinutes: number;
  price: number;
  priceStatus: PriceStatus;
  description: string;
  tags: string[];
}

export interface VisualFeatures {
  greenDensity: string; // e.g. 'عالية جداً (عرعر)'
  waterPresence?: string; // e.g. 'شلال عذب'
  seating: string; // e.g. 'جلسات مظللة'
  noiseIsolation: string; // e.g. 'هدوء تام'
  slope: string; // e.g. 'مسار مستوي'
}

export interface Location {
  id: string;
  name: string;
  arabicName: string;
  category: Category;
  lat: number;
  lng: number;
  area: string;
  description: string;
  openingTime: string; // '08:00'
  closingTime: string; // '20:00'
  estimatedVisitDuration: number; // minutes
  experiences: Experience[];
  price?: number;
  priceStatus?: PriceStatus;
  imageUrl?: string;
  isMountainRoute?: boolean; // e.g. Aqabat Dhee Ayn
  visualFeatures?: VisualFeatures;
  stickers?: string[];
}

export interface MealOption {
  id: string;
  type: 'breakfast' | 'lunch' | 'coffee' | 'dinner';
  locationId?: string;
  name: string;
  arabicName: string;
  avgDurationMinutes: number;
  estimatedPricePerPerson: number;
  priceStatus: PriceStatus;
  fixedTime?: string; // '13:30'
}

export type Pace = 'relaxed' | 'balanced' | 'packed';

export interface TripPreferences {
  durationDays: number;
  adultsCount: number;
  childrenCount: number;
  pace: Pace;
  mustVisitLocationIds: string[];
  selectedExperienceIds: string[];
  categories: Category[];
  startTimeOfDay: string; // e.g. '09:00'
  meals: {
    breakfast: boolean;
    lunch: boolean;
    coffee: boolean;
    dinner: boolean;
  };
  preferredMealPlaces?: {
    lunchLocationId?: string;
    dinnerLocationId?: string;
    coffeeLocationId?: string;
  };
}

export type Feasibility = 'robust' | 'tight' | 'infeasible';

export interface ScheduleItem {
  id: string;
  locationId: string;
  locationName: string;
  locationArabicName: string;
  category: Category;
  lat: number;
  lng: number;
  
  // Timing
  arrivalTime: string;      // '09:00'
  activityStartTime: string;// '09:05'
  activityEndTime: string;  // '10:35'
  activityDurationMinutes: number;
  
  // Travel to NEXT stop
  nextLocationId?: string;
  travelToNextMinutes: number;
  travelDistanceKm: number;
  isMountainTravel?: boolean;
  
  // Slack & feasibility for THIS stop
  slackMinutes: number;
  availableTimeMinutes: number;
  feasibility: Feasibility;
  isBreakingPoint: boolean; // First point where slack <= 15m or infeasible
  breakingReason?: string;
  
  // Nested experiences in this location
  selectedExperiences: Experience[];
  
  // Meal badge if this item is a meal
  isMeal?: boolean;
  mealType?: 'breakfast' | 'lunch' | 'coffee' | 'dinner';
  
  // Price status
  price: number;
  priceStatus: PriceStatus;
}

export type QualityStatus = 'excellent' | 'good' | 'suboptimal' | 'poor';

export interface PlanQualityInfo {
  score: number; // 0 to 100
  status: QualityStatus;
  statusArabic: string;
  reasonsArabic: string[];
  travelTimeRatioPercent: number;
  totalTravelMinutes: number;
  totalVisitMinutes: number;
}

export interface SmartSuggestion {
  id: string;
  nameArabic: string;
  locationArabicName: string;
  category: Category;
  reasonArabic: string;
  estimatedExtraMinutes: number;
  price: number;
}

export interface ScheduleDay {
  dayNumber: number;
  title: string;
  arabicTitle: string;
  items: ScheduleItem[];
  totalVisitMinutes: number;
  totalTravelMinutes: number;
  totalDistanceKm: number;
  overallFeasibility: Feasibility;
  breakingPointItem?: ScheduleItem;
  daySlackMinutes: number;
  quality: PlanQualityInfo;
  aiExplanation?: string;
  smartSuggestions?: SmartSuggestion[];
  suggestionStatusNoteArabic?: string;
}

export interface WhatIfRepairOption {
  id: string;
  titleArabic: string;
  descriptionArabic: string;
  repairType: 'keep_shift' | 'reorder_stops' | 'move_stop';
  qualityScoreAfter: number;
  qualityStatusAfter: QualityStatus;
  plan: CalculatedPlan;
  isRecommended: boolean;
  modifiedPreferences?: TripPreferences;
}

export interface CalculatedPlan {
  days: ScheduleDay[];
  totalBudgetPerPerson: {
    activities: number;
    activitiesStatus: PriceStatus;
    dining: number;
    diningStatus: PriceStatus;
    shoppingAllowance: number;
    totalMin: number;
    totalMax: number;
  };
  overallStatus: Feasibility;
  planQualityScore: number;
  qualityStatus: QualityStatus;
  qualityStatusArabic: string;
  qualityReasonsArabic: string[];
  isSequenceSuboptimal: boolean;
  sequenceWarningArabic?: string;
  recommendedSequenceArabic?: string;
  recommendedSequenceLocationIds?: string[];
  optimizedPlan?: CalculatedPlan;
}

export interface WhatIfParameters {
  delayMinutesAtStop: number; // e.g. +20 mins at current stop
  delayStopId?: string;
  startOfDayOffsetMinutes: number; // e.g. leave 20 mins later
  extendedLunchMinutes: number;
  extendedCoffeeMinutes: number;
  removedLocationId?: string;
  addedExperienceId?: string;
  paceOverride?: Pace;
  temperatureHigh?: boolean; // e.g. >42°C heatwave
}

export interface WhatIfComparison {
  before: CalculatedPlan;
  after: CalculatedPlan;
  impactSummaryArabic: string;
  timeShiftSummaryArabic: string;
  firstBrokenStopBefore?: string;
  firstBrokenStopAfter?: string;
  possibleRepairs: WhatIfRepairOption[];
  bestRepair?: WhatIfRepairOption;
}

export interface JournalPhoto {
  id: string;
  url: string; // data URL or sample image URL
  caption?: string;
}

export interface JournalMemory {
  id: string;
  dayNumber: number;
  title: string;
  arabicTitle: string;
  summary: string;
  photos: JournalPhoto[];
  date: string;
  locationsVisited: string[];
}

export interface EngineTestResult {
  testName: string;
  passed: boolean;
  details: string;
  calculatedValues?: Record<string, unknown>;
}

import { 
  TripPreferences, 
  CalculatedPlan, 
  ScheduleDay, 
  ScheduleItem, 
  Feasibility, 
  WhatIfParameters, 
  WhatIfComparison,
  WhatIfRepairOption,
  Pace,
  PriceStatus,
  QualityStatus,
  PlanQualityInfo,
  SmartSuggestion,
  Location
} from '../types';
import { ALBAHA_LOCATIONS, MEAL_OPTIONS, getTravelRoute } from '../data/albahaData';

// Time utility functions
export function timeStringToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTimeString(totalMinutes: number): string {
  const normalized = Math.max(0, Math.min(24 * 60 - 1, totalMinutes));
  const hours = Math.floor(normalized / 60);
  const minutes = Math.floor(normalized % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export function formatTimeArabic(timeStr: string): string {
  const mins = timeStringToMinutes(timeStr);
  const hours = Math.floor(mins / 60);
  const m = mins % 60;
  const period = hours >= 12 ? 'مساءً' : 'صباحاً';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const mStr = m > 0 ? `:${m.toString().padStart(2, '0')}` : '';
  return `${displayHours}${mStr} ${period}`;
}

// Pace multipliers for visit durations & buffers
const PACE_MULTIPLIERS: Record<Pace, { durationFactor: number; bufferMins: number }> = {
  relaxed: { durationFactor: 1.25, bufferMins: 20 },
  balanced: { durationFactor: 1.0, bufferMins: 10 },
  packed: { durationFactor: 0.85, bufferMins: 5 }
};

/**
 * Calculates a deterministic Plan Quality Score (0-100) based on real route math,
 * geographic sequence, travel overhead, slack buffers, and mountain route penalties.
 */
export function calculatePlanQualityScore(
  scheduleDays: ScheduleDay[]
): PlanQualityInfo {
  let totalVisit = 0;
  let totalTravel = 0;
  let hasInfeasible = false;
  let minSlackOverall = 999;
  let mountainLegsCount = 0;
  let backtrackingCount = 0;

  scheduleDays.forEach(day => {
    totalVisit += day.totalVisitMinutes;
    totalTravel += day.totalTravelMinutes;
    if (day.overallFeasibility === 'infeasible') hasInfeasible = true;
    if (day.daySlackMinutes < minSlackOverall) minSlackOverall = day.daySlackMinutes;

    for (let i = 0; i < day.items.length - 1; i++) {
      const itemA = day.items[i];
      const itemB = day.items[i + 1];

      if (itemA.isMountainTravel || itemB.isMountainTravel) {
        mountainLegsCount++;
      }

      // Backtracking detection: Jump between valley (Dhee Ayn) and city/far inland (Albaha Mall/Al-Aqiq)
      if (
        (itemA.locationId === 'dhee_ayn_village' && itemB.locationId === 'albaha_mall') ||
        (itemA.locationId === 'albaha_mall' && itemB.locationId === 'dhee_ayn_village')
      ) {
        backtrackingCount++;
      }
    }
  });

  const totalTime = totalVisit + totalTravel;
  const travelRatioPercent = totalTime > 0 ? Math.round((totalTravel / totalTime) * 100) : 0;

  let score = 100;
  const reasons: string[] = [];

  // Feasibility & Slack deductions
  if (hasInfeasible) {
    score -= 35;
    reasons.push('يتضمن الجدول محطات تتجاوز وقت الإغلاق أو تعاني من عدم توفر وقت كافٍ.');
  } else if (minSlackOverall < 15) {
    score -= 15;
    reasons.push(`الهامش الاحتياطي ضيق جداً (${minSlackOverall} دقيقة)، مما يجعل الجدول عرضة للتأخير عند أي طارئ.`);
  } else {
    reasons.push(`يتوفر وقت احتياطي جيد للراحة والاسترخاء (${minSlackOverall} دقيقة).`);
  }

  // Travel Ratio deductions
  if (travelRatioPercent > 40) {
    score -= 25;
    reasons.push(`وقت التنقل مرتفع يشكل ${travelRatioPercent}% من إجمالي وقت الرحلة.`);
  } else if (travelRatioPercent > 28) {
    score -= 12;
    reasons.push(`زمن القيادة معتدل يشكل حوالي ${travelRatioPercent}% من اليوم.`);
  } else {
    reasons.push(`تسلسل جغرافي ممتاز يوفر زمن التنقل (${travelRatioPercent}% قيادة).`);
  }

  // Backtracking deductions
  if (backtrackingCount > 0) {
    score -= 20;
    reasons.push('ترتيب المحطات يتضمن صعود ونزول عقبة الجبل بشكل مكرر وغير متسق جغرافياً.');
  }

  // Excessive mountain legs penalty
  if (mountainLegsCount >= 3) {
    score -= 10;
    reasons.push('كثرة الانتقالات الجبلية الملتوية في يوم واحد تزيد من إجهاد القيادة.');
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let status: QualityStatus = 'excellent';
  let statusArabic = 'خطة ممتازة 🌟';

  if (score < 50) {
    status = 'poor';
    statusArabic = 'خطة ضاغطة وتحتاج تحسين 🔴';
  } else if (score < 70) {
    status = 'suboptimal';
    statusArabic = 'ترتيب يحتاج تحسين 🟠';
  } else if (score < 82) {
    status = 'good';
    statusArabic = 'خطة جيدة ومريحة 🟡';
  }

  return {
    score,
    status,
    statusArabic,
    reasonsArabic: reasons,
    travelTimeRatioPercent: travelRatioPercent,
    totalTravelMinutes: totalTravel,
    totalVisitMinutes: totalVisit
  };
}

/**
 * Helper to build candidate permutations of location lists
 */
function getPermutations<T>(array: T[]): T[][] {
  if (array.length <= 1) return [array];
  if (array.length > 5) return [array]; // Limit permutation explosion for small sets
  const result: T[][] = [];
  for (let i = 0; i < array.length; i++) {
    const current = array[i];
    const remaining = array.slice(0, i).concat(array.slice(i + 1));
    const remainingPerms = getPermutations(remaining);
    for (const perm of remainingPerms) {
      result.push([current, ...perm]);
    }
  }
  return result;
}

/**
 * Deterministic Planning Engine for Al-Baha Smart Trip Planner
 */
export function calculateTripPlan(
  prefs: TripPreferences,
  whatIf?: WhatIfParameters,
  bypassOptimization: boolean = false
): CalculatedPlan {
  const pace = whatIf?.paceOverride || prefs.pace;
  const paceConfig = PACE_MULTIPLIERS[pace];
  const daysCount = Math.max(1, Math.min(4, prefs.durationDays));

  // 1. Filter out removed location if whatIf parameter provided
  let locationIdsToPlan = [...prefs.mustVisitLocationIds];
  if (whatIf?.removedLocationId) {
    locationIdsToPlan = locationIdsToPlan.filter(id => id !== whatIf.removedLocationId);
  }

  // Gather requested locations
  const selectedLocations = ALBAHA_LOCATIONS.filter(loc => locationIdsToPlan.includes(loc.id));

  // 2. Multi-day deduplication (usedLocations) to prevent repeating same location across days
  const targetMinLocations = Math.max(daysCount * 2, selectedLocations.length);
  if (selectedLocations.length < targetMinLocations) {
    const additional = ALBAHA_LOCATIONS.filter(
      loc => !selectedLocations.some(s => s.id === loc.id)
    );
    selectedLocations.push(...additional.slice(0, targetMinLocations - selectedLocations.length));
  }

  // 3. Distribute unique locations across days using bucket allocation
  const dayBuckets: (typeof ALBAHA_LOCATIONS)[] = Array.from({ length: daysCount }, () => []);
  const usedLocationIdsSet = new Set<string>();

  selectedLocations.forEach(loc => {
    // Pick the day bucket with the fewest locations that doesn't already contain this location
    let targetBucketIdx = -1;
    for (let d = 0; d < daysCount; d++) {
      if (!dayBuckets[d].some(item => item.id === loc.id)) {
        if (targetBucketIdx === -1 || dayBuckets[d].length < dayBuckets[targetBucketIdx].length) {
          targetBucketIdx = d;
        }
      }
    }
    if (targetBucketIdx === -1) targetBucketIdx = 0;
    dayBuckets[targetBucketIdx].push(loc);
    usedLocationIdsSet.add(loc.id);
  });

  const scheduleDays: ScheduleDay[] = [];
  let globalInfeasibleCount = 0;

  // 4. Build each day's timeline
  for (let d = 0; d < daysCount; d++) {
    const dayLocations = dayBuckets[d];

    let startMins = timeStringToMinutes(prefs.startTimeOfDay || '09:00');
    if (whatIf?.startOfDayOffsetMinutes) {
      startMins += whatIf.startOfDayOffsetMinutes;
    }

    const items: ScheduleItem[] = [];
    let currentTimeMins = startMins;
    let dayTotalVisit = 0;
    let dayTotalTravel = 0;
    let dayTotalDist = 0;
    let firstBreakingPoint: ScheduleItem | undefined = undefined;

    // Meals injection setup
    const hasBreakfast = prefs.meals.breakfast && d === 0;
    const hasLunch = prefs.meals.lunch;
    const hasCoffee = prefs.meals.coffee;
    const hasDinner = prefs.meals.dinner;

    if (hasBreakfast) {
      const bMeal = MEAL_OPTIONS.find(m => m.type === 'breakfast') || MEAL_OPTIONS[0];
      const dur = Math.round(bMeal.avgDurationMinutes * paceConfig.durationFactor);

      const arrStr = minutesToTimeString(currentTimeMins);
      const actStartStr = minutesToTimeString(currentTimeMins + 5);
      const actEndStr = minutesToTimeString(currentTimeMins + 5 + dur);

      items.push({
        id: `meal_b_${d}`,
        locationId: 'bait_aseeda',
        locationName: bMeal.name,
        locationArabicName: bMeal.arabicName,
        category: 'restaurant',
        lat: 20.0120,
        lng: 41.4650,
        arrivalTime: arrStr,
        activityStartTime: actStartStr,
        activityEndTime: actEndStr,
        activityDurationMinutes: dur,
        travelToNextMinutes: 10,
        travelDistanceKm: 5,
        slackMinutes: 45,
        availableTimeMinutes: 60,
        feasibility: 'robust',
        isBreakingPoint: false,
        selectedExperiences: [],
        isMeal: true,
        mealType: 'breakfast',
        price: bMeal.estimatedPricePerPerson,
        priceStatus: bMeal.priceStatus
      });

      currentTimeMins += 5 + dur + 10;
      dayTotalVisit += dur;
      dayTotalTravel += 10;
      dayTotalDist += 5;
    }

    // Process each location in day's bucket
    for (let i = 0; i < dayLocations.length; i++) {
      const loc = dayLocations[i];
      const nextLoc = dayLocations[i + 1];

      // What-If delay injection
      let stopDelay = 0;
      if (whatIf?.delayStopId === loc.id && whatIf.delayMinutesAtStop) {
        stopDelay = whatIf.delayMinutesAtStop;
      }

      // Cluster experiences belonging to this same location
      const matchedExps = loc.experiences.filter(exp => 
        prefs.selectedExperienceIds.includes(exp.id) || prefs.selectedExperienceIds.length === 0
      );

      if (whatIf?.addedExperienceId) {
        const addedExp = loc.experiences.find(e => e.id === whatIf.addedExperienceId);
        if (addedExp && !matchedExps.some(e => e.id === addedExp.id)) {
          matchedExps.push(addedExp);
        }
      }

      // Total visit duration = sum of selected experiences in this location or base location duration
      const totalExpDuration = matchedExps.length > 0
        ? matchedExps.reduce((sum, e) => sum + e.durationMinutes, 0)
        : loc.estimatedVisitDuration;

      let visitMins = Math.round(totalExpDuration * paceConfig.durationFactor) + stopDelay;

      // Travel to this location from previous
      let routeMins = 0;
      let routeKm = 0;
      let isMountain = false;

      if (items.length > 0) {
        const lastItem = items[items.length - 1];
        const route = getTravelRoute(lastItem.locationId, loc.id);
        routeMins = route.durationMinutes;
        routeKm = route.distanceKm;
        isMountain = route.isMountainRoute;
      }

      // Check fixed lunch injection constraint (~13:00 - 13:30)
      if (hasLunch && !items.some(it => it.mealType === 'lunch') && currentTimeMins + routeMins >= timeStringToMinutes('13:00')) {
        const lunchLocId = prefs.preferredMealPlaces?.lunchLocationId || 'traditional_heritage_restaurant';
        const lunchMeal = MEAL_OPTIONS.find(m => m.locationId === lunchLocId) || MEAL_OPTIONS.find(m => m.type === 'lunch') || MEAL_OPTIONS[1];
        let lunchDur = Math.round(lunchMeal.avgDurationMinutes * paceConfig.durationFactor);
        if (whatIf?.extendedLunchMinutes) {
          lunchDur += whatIf.extendedLunchMinutes;
        }

        const lunchArrStr = minutesToTimeString(currentTimeMins);
        const lunchEndStr = minutesToTimeString(currentTimeMins + lunchDur);

        items.push({
          id: `meal_lunch_${d}`,
          locationId: lunchMeal.locationId || 'traditional_heritage_restaurant',
          locationName: lunchMeal.name,
          locationArabicName: lunchMeal.arabicName,
          category: 'restaurant',
          lat: 20.0110,
          lng: 41.4720,
          arrivalTime: lunchArrStr,
          activityStartTime: lunchArrStr,
          activityEndTime: lunchEndStr,
          activityDurationMinutes: lunchDur,
          travelToNextMinutes: routeMins,
          travelDistanceKm: routeKm,
          slackMinutes: 30,
          availableTimeMinutes: 45,
          feasibility: 'robust',
          isBreakingPoint: false,
          selectedExperiences: [],
          isMeal: true,
          mealType: 'lunch',
          price: lunchMeal.estimatedPricePerPerson,
          priceStatus: lunchMeal.priceStatus
        });

        currentTimeMins += lunchDur + routeMins;
        dayTotalVisit += lunchDur;
        dayTotalTravel += routeMins;
        dayTotalDist += routeKm;
      }

      // Timing for current clustered location
      const arrivalMins = currentTimeMins + routeMins;
      const activityStartMins = arrivalMins + 5;
      const activityEndMins = activityStartMins + visitMins;

      // Travel to next stop
      let nextRouteMins = 0;
      let nextRouteKm = 0;
      if (nextLoc) {
        const nextRoute = getTravelRoute(loc.id, nextLoc.id);
        nextRouteMins = nextRoute.durationMinutes;
        nextRouteKm = nextRoute.distanceKm;
      } else {
        nextRouteMins = 15;
        nextRouteKm = 10;
      }

      // Hard closing constraint
      const closingMins = timeStringToMinutes(loc.closingTime || '22:00');
      const endOfDayHardLimit = Math.min(closingMins, timeStringToMinutes('22:30'));
      const availableMins = Math.max(0, endOfDayHardLimit - arrivalMins);

      // Slack formula
      const bufferMins = paceConfig.bufferMins;
      const slackMins = availableMins - (visitMins + nextRouteMins + bufferMins);

      let stopFeasibility: Feasibility = 'robust';
      let isBreaking = false;
      let breakReason = '';

      if (slackMins < 0 || activityEndMins > closingMins) {
        stopFeasibility = 'infeasible';
        isBreaking = true;
        breakReason = activityEndMins > closingMins 
          ? `يتجاوز موعد إغلاق ${loc.arabicName} (${loc.closingTime})`
          : `التأخير التراكمي يضغط الوقت المتاح بشكل حرِج`;
        globalInfeasibleCount++;
      } else if (slackMins <= 20) {
        stopFeasibility = 'tight';
        if (!firstBreakingPoint) {
          isBreaking = true;
          breakReason = `هامش الأمان منخفض جداً (${slackMins} دقيقة)، أي تأخير إضافي يؤثر على المحطات التالية`;
        }
      }

      const expPriceSum = matchedExps.reduce((sum, e) => sum + (e.price || 0), loc.price || 0);

      const scheduleItem: ScheduleItem = {
        id: `stop_${d}_${loc.id}`,
        locationId: loc.id,
        locationName: loc.name,
        locationArabicName: loc.arabicName,
        category: loc.category,
        lat: loc.lat,
        lng: loc.lng,
        arrivalTime: minutesToTimeString(arrivalMins),
        activityStartTime: minutesToTimeString(activityStartMins),
        activityEndTime: minutesToTimeString(activityEndMins),
        activityDurationMinutes: visitMins,
        nextLocationId: nextLoc?.id,
        travelToNextMinutes: nextRouteMins,
        travelDistanceKm: nextRouteKm,
        isMountainTravel: isMountain,
        slackMinutes: Math.round(slackMins),
        availableTimeMinutes: availableMins,
        feasibility: stopFeasibility,
        isBreakingPoint: isBreaking,
        breakingReason: breakReason,
        selectedExperiences: matchedExps,
        price: expPriceSum,
        priceStatus: (loc.priceStatus || 'confirmed') as PriceStatus
      };

      if (isBreaking && !firstBreakingPoint) {
        firstBreakingPoint = scheduleItem;
      }

      items.push(scheduleItem);

      currentTimeMins = activityEndMins;
      dayTotalVisit += visitMins;
      dayTotalTravel += routeMins;
      dayTotalDist += routeKm;
    }

    // Insert Coffee Break
    if (hasCoffee && !items.some(it => it.mealType === 'coffee')) {
      const coffeeMeal = MEAL_OPTIONS.find(m => m.type === 'coffee') || MEAL_OPTIONS[3];
      let coffeeDur = Math.round(coffeeMeal.avgDurationMinutes * paceConfig.durationFactor);
      if (whatIf?.extendedCoffeeMinutes) {
        coffeeDur += whatIf.extendedCoffeeMinutes;
      }

      const coffeeArrStr = minutesToTimeString(currentTimeMins + 10);
      const coffeeEndStr = minutesToTimeString(currentTimeMins + 10 + coffeeDur);

      items.push({
        id: `meal_coffee_${d}`,
        locationId: coffeeMeal.locationId || 'matcha_purple_arrow',
        locationName: coffeeMeal.name,
        locationArabicName: coffeeMeal.arabicName,
        category: 'cafe',
        lat: 20.0180,
        lng: 41.4610,
        arrivalTime: coffeeArrStr,
        activityStartTime: coffeeArrStr,
        activityEndTime: coffeeEndStr,
        activityDurationMinutes: coffeeDur,
        travelToNextMinutes: 10,
        travelDistanceKm: 6,
        slackMinutes: 25,
        availableTimeMinutes: 40,
        feasibility: 'robust',
        isBreakingPoint: false,
        selectedExperiences: [],
        isMeal: true,
        mealType: 'coffee',
        price: coffeeMeal.estimatedPricePerPerson,
        priceStatus: coffeeMeal.priceStatus
      });

      currentTimeMins += 10 + coffeeDur;
      dayTotalVisit += coffeeDur;
    }

    // Insert Dinner
    if (hasDinner && !items.some(it => it.mealType === 'dinner')) {
      const dinnerMeal = MEAL_OPTIONS.find(m => m.type === 'dinner') || MEAL_OPTIONS[4];
      const dinnerDur = Math.round(dinnerMeal.avgDurationMinutes * paceConfig.durationFactor);

      const dinnerArrStr = minutesToTimeString(currentTimeMins + 15);
      const dinnerEndStr = minutesToTimeString(currentTimeMins + 15 + dinnerDur);

      items.push({
        id: `meal_dinner_${d}`,
        locationId: dinnerMeal.locationId || 'raghadan_forest',
        locationName: dinnerMeal.name,
        locationArabicName: dinnerMeal.arabicName,
        category: 'restaurant',
        lat: 20.0820,
        lng: 41.4210,
        arrivalTime: dinnerArrStr,
        activityStartTime: dinnerArrStr,
        activityEndTime: dinnerEndStr,
        activityDurationMinutes: dinnerDur,
        travelToNextMinutes: 15,
        travelDistanceKm: 12,
        slackMinutes: 30,
        availableTimeMinutes: 50,
        feasibility: 'robust',
        isBreakingPoint: false,
        selectedExperiences: [],
        isMeal: true,
        mealType: 'dinner',
        price: dinnerMeal.estimatedPricePerPerson,
        priceStatus: dinnerMeal.priceStatus
      });

      currentTimeMins += 15 + dinnerDur;
      dayTotalVisit += dinnerDur;
    }

    // Day feasibility & min slack
    const hasInfeasible = items.some(it => it.feasibility === 'infeasible');
    const hasTight = items.some(it => it.feasibility === 'tight');
    const dayOverallFeasibility: Feasibility = hasInfeasible ? 'infeasible' : hasTight ? 'tight' : 'robust';
    const minSlackInDay = Math.min(...items.map(it => it.slackMinutes));

    // Smart contextual suggestions with explicit REASON
    const dayLocationIds = new Set(dayLocations.map(l => l.id));
    const smartSuggestions: SmartSuggestion[] = [];

    // Find nearby unused locations within 8 km / same area
    const candidates = ALBAHA_LOCATIONS.filter(l => !dayLocationIds.has(l.id));
    for (const cand of candidates) {
      if (smartSuggestions.length >= 2) break;
      for (const currentLoc of dayLocations) {
        const route = getTravelRoute(currentLoc.id, cand.id);
        if (route.distanceKm <= 10 && route.durationMinutes <= 15) {
          smartSuggestions.push({
            id: cand.id,
            nameArabic: cand.arabicName,
            locationArabicName: cand.arabicName,
            category: cand.category,
            reasonArabic: `السبب: تقع بالقرب من (${currentLoc.arabicName}) حيث تبعد ${route.distanceKm} كم فقط (${route.durationMinutes} دقيقة قيادة) ويمكن إضافتها دون إرهاق.`,
            estimatedExtraMinutes: cand.estimatedVisitDuration,
            price: cand.price || 0
          });
          break;
        }
      }
    }

    const suggestionStatusNote = smartSuggestions.length === 0
      ? 'لا يوجد اقتراح إضافي مناسب قاطعة للمسافة دون التأثير على جودة خطتك.'
      : undefined;

    const dummyDay: ScheduleDay = {
      dayNumber: d + 1,
      title: `Day ${d + 1} Plan`,
      arabicTitle: `خطة اليوم ${d + 1}`,
      items,
      totalVisitMinutes: dayTotalVisit,
      totalTravelMinutes: dayTotalTravel,
      totalDistanceKm: Math.round(dayTotalDist),
      overallFeasibility: dayOverallFeasibility,
      breakingPointItem: firstBreakingPoint,
      daySlackMinutes: minSlackInDay,
      quality: {
        score: 0,
        status: 'excellent',
        statusArabic: '',
        reasonsArabic: [],
        travelTimeRatioPercent: 0,
        totalTravelMinutes: dayTotalTravel,
        totalVisitMinutes: dayTotalVisit
      },
      smartSuggestions,
      suggestionStatusNoteArabic: suggestionStatusNote
    };

    // Calculate day quality
    dummyDay.quality = calculatePlanQualityScore([dummyDay]);
    scheduleDays.push(dummyDay);
  }

  // 5. Calculate overall plan quality score
  const overallQuality = calculatePlanQualityScore(scheduleDays);

  // 6. Check sequence optimization: compare current sequence score with candidate permutations
  let isSequenceSuboptimal = false;
  let sequenceWarningArabic: string | undefined = undefined;
  let recommendedSequenceArabic: string | undefined = undefined;
  let recommendedSequenceLocationIds: string[] | undefined = undefined;
  let optimizedPlan: CalculatedPlan | undefined = undefined;

  if (!bypassOptimization && prefs.mustVisitLocationIds.length >= 2) {
    const perms = getPermutations(prefs.mustVisitLocationIds);
    let bestScore = overallQuality.score;
    let bestPerm = prefs.mustVisitLocationIds;

    for (const perm of perms) {
      if (JSON.stringify(perm) === JSON.stringify(prefs.mustVisitLocationIds)) continue;
      const candidatePrefs: TripPreferences = { ...prefs, mustVisitLocationIds: perm };
      const candidatePlan = calculateTripPlan(candidatePrefs, whatIf, true);
      if (candidatePlan.planQualityScore > bestScore) {
        bestScore = candidatePlan.planQualityScore;
        bestPerm = perm;
        optimizedPlan = candidatePlan;
      }
    }

    // If current score is suboptimal (< 75) or best score is significantly higher (>= 10 points)
    if (bestScore > overallQuality.score && (overallQuality.score < 75 || bestScore - overallQuality.score >= 10)) {
      isSequenceSuboptimal = true;
      const currentLocNames = prefs.mustVisitLocationIds
        .map(id => ALBAHA_LOCATIONS.find(l => l.id === id)?.arabicName)
        .filter(Boolean)
        .join(' ← ');

      const bestLocNames = bestPerm
        .map(id => ALBAHA_LOCATIONS.find(l => l.id === id)?.arabicName)
        .filter(Boolean)
        .join(' ← ');

      sequenceWarningArabic = `الخطة ممكنة زمنيًا، لكن ترتيبها الحالي (${currentLocNames}) غير مناسب ويسبب تنقلاً مكرراً عبر جبال الباحة.`;
      recommendedSequenceArabic = `الترتيب المقترح الأفضل: (${bestLocNames})`;
      recommendedSequenceLocationIds = bestPerm;
    }
  }

  // Budget calculations
  let totalActCost = 0;
  let actStatus: PriceStatus = 'confirmed';
  let totalDiningCost = 0;

  scheduleDays.forEach(day => {
    day.items.forEach(item => {
      if (item.isMeal) {
        totalDiningCost += item.price;
      } else {
        totalActCost += item.price;
        if (item.priceStatus === 'estimated') actStatus = 'estimated';
      }
    });
  });

  const overallFeasibility: Feasibility = globalInfeasibleCount > 0 
    ? 'infeasible' 
    : scheduleDays.some(d => d.overallFeasibility === 'tight') 
    ? 'tight' 
    : 'robust';

  return {
    days: scheduleDays,
    totalBudgetPerPerson: {
      activities: totalActCost,
      activitiesStatus: actStatus,
      dining: totalDiningCost,
      diningStatus: 'estimated',
      shoppingAllowance: 100,
      totalMin: totalActCost + totalDiningCost + 50,
      totalMax: totalActCost + totalDiningCost + 150
    },
    overallStatus: overallFeasibility,
    planQualityScore: overallQuality.score,
    qualityStatus: overallQuality.status,
    qualityStatusArabic: overallQuality.statusArabic,
    qualityReasonsArabic: overallQuality.reasonsArabic,
    isSequenceSuboptimal,
    sequenceWarningArabic,
    recommendedSequenceArabic,
    recommendedSequenceLocationIds,
    optimizedPlan
  };
}

/**
 * Runs a What-If simulation comparing baseline schedule against scenario parameters,
 * detecting conflicts, and generating concrete candidate repair options with quality scores.
 */
export function simulateWhatIf(
  prefs: TripPreferences,
  whatIf: WhatIfParameters
): WhatIfComparison {
  const before = calculateTripPlan(prefs);
  const after = calculateTripPlan(prefs, whatIf);

  let impactSummaryArabic = '';
  let timeShiftSummaryArabic = '';

  const firstBrokenBefore = before.days.flatMap(d => d.items).find(i => i.isBreakingPoint);
  const firstBrokenAfter = after.days.flatMap(d => d.items).find(i => i.isBreakingPoint);

  if (whatIf.delayMinutesAtStop) {
    impactSummaryArabic = `إضافة تأخير ${whatIf.delayMinutesAtStop} دقيقة تسبب في إزاحة أوقات الوصول للأنشطة التالية وانخفاض الوقت الاحتياطي.`;
  } else if (whatIf.startOfDayOffsetMinutes) {
    impactSummaryArabic = `تأخير موعد الانطلاق بـ ${whatIf.startOfDayOffsetMinutes} دقيقة أدى إلى ضغط جدول اليوم وتقليص مرونة المواعيد.`;
  } else if (whatIf.temperatureHigh) {
    impactSummaryArabic = `ارتفاع درجة الحرارة (>42°م) يجعل الجلسات والأنشطة الخارجية في المواقع المكشوفة غير صحية نهاراً.`;
  } else if (whatIf.removedLocationId) {
    const loc = ALBAHA_LOCATIONS.find(l => l.id === whatIf.removedLocationId);
    impactSummaryArabic = `حذف محطة (${loc?.arabicName || 'المحطة'}) وفر وقتاً إضافياً وزاد الهامش الاحتياطي لباقي الأنشطة.`;
  } else {
    impactSummaryArabic = `تم إعادة حساب الخطة وتحديث جودة الترتيب بناءً على المدخلات الجديدة.`;
  }

  if (firstBrokenAfter && !firstBrokenBefore) {
    timeShiftSummaryArabic = `تنبيه: التعديل جعل محطة (${firstBrokenAfter.locationArabicName}) أكثر تأثراً بـ احتياطي متبقٍ قدره ${firstBrokenAfter.slackMinutes} دقيقة.`;
  } else if (!firstBrokenAfter && firstBrokenBefore) {
    timeShiftSummaryArabic = `ممتاز! التعديل أزال الضغط الزمني وزاد من مرونة الخطة.`;
  } else {
    timeShiftSummaryArabic = `تغيرت مرونة الخطة وأصبحت جودة الترتيب ${after.planQualityScore}/100.`;
  }

  // Generate Repairs Options
  const possibleRepairs: WhatIfRepairOption[] = [];

  // Repair Option 1: Keep & Shift Times
  possibleRepairs.push({
    id: 'repair_keep_shift',
    titleArabic: 'خيار 1: الإبقاء على نفس الترتيب مع إزاحة المواعيد',
    descriptionArabic: `استمرار الرحلة حسب الترتيب الحالي مع قبول الانطلاق المتأخر. جودة الخطة المتوقعة: ${after.planQualityScore}/100.`,
    repairType: 'keep_shift',
    qualityScoreAfter: after.planQualityScore,
    qualityStatusAfter: after.qualityStatus,
    plan: after,
    isRecommended: false
  });

  // Repair Option 2: Reorder Remaining Stops for Optimal Driving
  if (prefs.mustVisitLocationIds.length >= 2) {
    const reversedIds = [...prefs.mustVisitLocationIds].reverse();
    const reorderedPrefs: TripPreferences = { ...prefs, mustVisitLocationIds: reversedIds };
    const reorderedPlan = calculateTripPlan(reorderedPrefs, whatIf);

    possibleRepairs.push({
      id: 'repair_reorder',
      titleArabic: 'خيار 2: إعادة ترتيب المحطات لتقليل زمن القيادة',
      descriptionArabic: `تغيير تسلسل زيارة الأماكن لاستيعاب التأخير وتوفير وقت قيادة أطول. جودة الخطة المتوقعة: ${reorderedPlan.planQualityScore}/100.`,
      repairType: 'reorder_stops',
      qualityScoreAfter: reorderedPlan.planQualityScore,
      qualityStatusAfter: reorderedPlan.qualityStatus,
      plan: reorderedPlan,
      isRecommended: reorderedPlan.planQualityScore > after.planQualityScore,
      modifiedPreferences: reorderedPrefs
    });
  }

  // Repair Option 3: Move or Remove Furthest Stop
  if (prefs.mustVisitLocationIds.length > 1) {
    const trimmedIds = prefs.mustVisitLocationIds.slice(0, -1);
    const trimmedPrefs: TripPreferences = { ...prefs, mustVisitLocationIds: trimmedIds };
    const trimmedPlan = calculateTripPlan(trimmedPrefs, whatIf);

    possibleRepairs.push({
      id: 'repair_move_stop',
      titleArabic: 'خيار 3: نقل أو حذف المحطة البعيدة لليوم التالي',
      descriptionArabic: `حذف المحطة الأخيرة من هذا اليوم وتخصيص وقت أكبر للراحة والأنشطة القريبة. جودة الخطة المتوقعة: ${trimmedPlan.planQualityScore}/100.`,
      repairType: 'move_stop',
      qualityScoreAfter: trimmedPlan.planQualityScore,
      qualityStatusAfter: trimmedPlan.qualityStatus,
      plan: trimmedPlan,
      isRecommended: trimmedPlan.planQualityScore > after.planQualityScore,
      modifiedPreferences: trimmedPrefs
    });
  }

  // Sort repairs by Quality Score after repair
  possibleRepairs.sort((a, b) => b.qualityScoreAfter - a.qualityScoreAfter);
  if (possibleRepairs.length > 0) {
    possibleRepairs[0].isRecommended = true;
  }

  return {
    before,
    after,
    impactSummaryArabic,
    timeShiftSummaryArabic,
    firstBrokenStopBefore: firstBrokenBefore?.locationArabicName,
    firstBrokenStopAfter: firstBrokenAfter?.locationArabicName,
    possibleRepairs,
    bestRepair: possibleRepairs[0]
  };
}

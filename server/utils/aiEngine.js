/**
 * Heuristic AI Engine for Food Expiry Prediction
 * Based on safe storage guidelines (USDA/FDA)
 */

const foodData = {
  "cooked_rice": { window: 6, priority: "High" },
  "cooked_meat": { window: 12, priority: "High" },
  "bread": { window: 24, priority: "Low" },
  "vegetables": { window: 18, priority: "Medium" },
  "fruits": { window: 36, priority: "Low" },
  "dairy": { window: 8, priority: "High" },
  "canned": { window: 72, priority: "Low" },
  "default": { window: 12, priority: "Medium" }
};

exports.predictExpiry = (foodType, timeCookedAgoHours = 0) => {
  const type = foodType.toLowerCase().replace(/\s+/g, '_');
  const metadata = foodData[type] || foodData["default"];
  
  const remainingHours = Math.max(0, metadata.window - timeCookedAgoHours);
  
  let dynamicPriority = metadata.priority;
  if (remainingHours < 4) dynamicPriority = "High";
  
  return {
    safeHours: remainingHours,
    priorityLevel: dynamicPriority,
    consumptionWindow: `${remainingHours} hours remaining`
  };
};

/**
 * Trust Score Calculator
 * Dynamically adjusts score based on events
 */
exports.calculateNewTrustScore = (currentScore, eventType) => {
  let delta = 0;
  switch (eventType) {
    case 'SUCCESSFUL_PICKUP': delta = 2; break;
    case 'POSITIVE_REVIEW': delta = 1; break;
    case 'NEGATIVE_REVIEW': delta = -5; break;
    case 'LATE_PICKUP': delta = -2; break;
    case 'CANCELLED_PICKUP': delta = -10; break;
    default: delta = 0;
  }
  
  return Math.min(100, Math.max(0, currentScore + delta));
};

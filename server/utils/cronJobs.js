const cron = require('node-cron');
const Listing = require('../models/Listing');

// Start the cron job to check for expired food every hour
const startCronJobs = () => {
  console.log("⏱️ AI Automated Expiration Engine Activated.");

  // Runs every hour at minute 0: "0 * * * *"
  // For demonstration/testing, we can run it every minute with "* * * * *"
  cron.schedule('0 * * * *', async () => {
    try {
      console.log("[CRON] Sweeping database for expired food listings...");
      const now = new Date();
      
      // Get all currently available listings
      const availableListings = await Listing.find({ status: 'available' });
      
      let expiredCount = 0;
      
      for (const item of availableListings) {
        // Calculate the absolute expiration time based on when it was created + AI safe hours
        const initialSafeHours = item.aiPrediction?.safeHours || 12;
        const expirationTime = new Date(item.createdAt.getTime() + (initialSafeHours * 60 * 60 * 1000));
        
        // If the current time has passed the expiration time, mark it as expired!
        if (now > expirationTime) {
          item.status = 'expired';
          
          // Force safeHours to 0
          if (item.aiPrediction) {
            item.aiPrediction.safeHours = 0;
            item.aiPrediction.priorityLevel = 'Expired';
            item.aiPrediction.consumptionWindow = '0 hours remaining';
          }
          
          await item.save();
          expiredCount++;
          console.log(`[CRON] 🚨 Listing ${item._id} (${item.name}) has EXPIRED. Removed from marketplace.`);
        }
      }
      
      if (expiredCount > 0) {
        console.log(`[CRON] Sweep complete. ${expiredCount} expired items removed.`);
      }
    } catch (error) {
      console.error("[CRON] Error during expiration sweep:", error);
    }
  });
};

module.exports = { startCronJobs };

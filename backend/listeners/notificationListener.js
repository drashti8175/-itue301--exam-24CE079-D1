const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start — SMS to ${email} for ${trackingId} → ${destinationCity} [${new Date().toISOString()}]`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done  — SMS sent for ${trackingId} [${new Date().toISOString()}]`);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});

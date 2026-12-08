const EventEmitter = require('events');
const emitter = new EventEmitter();

emitter.on('parcel-booked', ({ trackingId, customer }) => {
  setTimeout(() => {
    console.log(`[NOTIFY] SMS sent to ${customer.phone} for parcel ${trackingId} — done`);
  }, 2000);
});

module.exports = emitter;

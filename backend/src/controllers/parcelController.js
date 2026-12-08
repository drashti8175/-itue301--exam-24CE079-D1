const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../../events/parcelEvents');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const calcCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.Types.ObjectId.isValid(originHubId))
      return res.status(400).json({ success: false, message: 'Invalid originHubId' });

    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ success: false, message: 'Hub not found' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Hub is not operational' });

    const trackingId = `SP${Date.now()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    const charge = calcCharge(weightKg, serviceType);

    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId,
      destinationCity, weightKg, serviceType, charge,
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId,
      destinationCity,
      email: customer?.email || 'unknown',
    });

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

const myParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
};

// Public tracking deliberately exposes only shipment information, never customer data.
const trackParcel = async (req, res, next) => {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    const parcel = await Parcel.findOne({ trackingId })
      .select('trackingId destinationCity weightKg serviceType charge status createdAt')
      .lean();

    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid parcel ID' });

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id)
      return res.status(403).json({ success: false, message: 'Forbidden: not your parcel' });
    if (parcel.status !== 'booked')
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });

    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid parcel ID' });

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const { status } = req.body;
    const currentIdx = STATUS_FLOW.indexOf(parcel.status);
    const nextIdx = STATUS_FLOW.indexOf(status);
    if (currentIdx === -1 || nextIdx !== currentIdx + 1)
      return res.status(400).json({ success: false, message: 'Status must move forward by exactly one step' });

    parcel.status = status;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

const agentParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ status: { $nin: ['delivered', 'cancelled'] } })
      .populate('customerId', 'name email')
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, parcels });
  } catch (err) { next(err); }
};

module.exports = { bookParcel, myParcels, trackParcel, cancelParcel, updateStatus, agentParcels };

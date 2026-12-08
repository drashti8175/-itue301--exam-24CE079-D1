const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || !destinationCity || weightKg === undefined || !serviceType)
    return res.status(400).json({ success: false, message: 'originHubId, destinationCity, weightKg and serviceType are required' });

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '')
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });

  if (typeof weightKg !== 'number' || weightKg < 0.1 || weightKg > 30)
    return res.status(400).json({ success: false, message: 'weightKg must be a number between 0.1 and 30' });

  if (!['standard', 'express'].includes(serviceType))
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });

  next();
};

module.exports = validateParcel;

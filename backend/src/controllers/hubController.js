const Hub = require('../models/Hub');
const { cache, HUBS_KEY } = require('../utils/hubCache');

const listHubs = async (req, res, next) => {
  try {
    const cached = cache.get(HUBS_KEY);
    if (cached !== undefined) return res.set('X-Cache', 'HIT').json({ success: true, hubs: cached });

    const hubs = await Hub.find().lean();
    cache.set(HUBS_KEY, hubs);
    res.set('X-Cache', 'MISS').json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
};

const toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_KEY);
    res.json({ success: true, hub });
  } catch (err) {
    next(err);
  }
};

module.exports = { listHubs, toggleHub };

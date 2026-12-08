const router = require('express').Router();
const { bookParcel, myParcels, trackParcel, cancelParcel, updateStatus, agentParcels } = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);
router.get('/my', authGuard, authorize('customer'), myParcels);
router.get('/agent', authGuard, authorize('agent'), agentParcels);
router.get('/track/:trackingId', trackParcel);
router.patch('/:id/cancel', authGuard, authorize('customer'), cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent'), updateStatus);

module.exports = router;

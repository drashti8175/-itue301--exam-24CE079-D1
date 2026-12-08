const router = require('express').Router();
const { bookParcel, myParcels, cancelParcel, updateStatus, agentParcels } = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);
router.get('/my', authGuard, authorize('customer'), myParcels);
router.get('/agent', authGuard, authorize('agent', 'admin'), agentParcels);
router.patch('/:id/cancel', authGuard, authorize('customer'), cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateStatus);

module.exports = router;

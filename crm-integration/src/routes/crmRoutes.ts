import { Router } from 'express';
import { syncPipeDriveDeals, findByDealId, getDealsByUserId } from '../controllers/dealController';

const router = Router();

// Sync all deals from Pipedrive
// GET /api/v1/crm/sync
router.get('/sync', syncPipeDriveDeals);

// Get deals by Pipedrive deal ID
// GET /api/v1/crm/deal
router.get('/deals/:dealId', findByDealId);

// Get deals by user ID (data.user_id.id)
// GET /api/v1/crm/user/:userId
router.get('/deals/user/:userId', getDealsByUserId);

export default router;

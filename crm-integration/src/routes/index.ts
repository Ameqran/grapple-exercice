import { Router } from 'express';
import crmRoutes from './crmRoutes';

const router = Router();

router.use(crmRoutes);

export default router;

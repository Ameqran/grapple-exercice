import { Router } from 'express';
import sessionRoutes from './sessionRoutes';

const router = Router();

router.use(sessionRoutes);

export default router;

import { Request, Response, NextFunction } from 'express';
import dealRepository from '../repositories/dealRepository';
import { getAllDeals } from '../clients/pipedriveClient';

export const findByDealId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const dealId = parseInt(req.params.dealId as string, 10);
    
    if (isNaN(dealId)) {
      return res.status(400).json({
        error: 'Invalid deal ID',
        message: 'Deal ID must be a valid number',
      });
    }

    const deals = await dealRepository.findByDealId(dealId);
    
    res.json({
      count: deals.length,
      deals: deals.map((deal) => ({
        id: deal._id.toString(),
        data: deal.data,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getDealsByUserId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = parseInt(req.params.userId as string, 10);
    
    if (isNaN(userId)) {
      return res.status(400).json({
        error: 'Invalid user ID',
        message: 'User ID must be a valid number',
      });
    }

    const deals = await dealRepository.findByUserId(userId);
    
    res.json({
      count: deals.length,
      deals: deals.map((deal) => ({
        id: deal._id.toString(),
        data: deal.data,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const syncPipeDriveDeals = async(
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const deals = await getAllDeals();
    
    // Ensure deals is an array (handle null/undefined responses)
    const dealsArray = Array.isArray(deals) ? deals : [];
    
    const dealsToSave = dealsArray.map((deal) => ({
      data: deal,
    }));

    const savedDeals = await dealRepository.saveAll(dealsToSave);

    res.json({
      message: `Successfully synced ${savedDeals.length} deals`,
      count: savedDeals.length,
      deals: savedDeals.map((deal) => ({
        id: deal._id.toString(),
        data: deal.data,
      })),
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      error: 'Failed to sync deals from Pipedrive',
      message: errorMessage,
    });
  }
};
import Deal, { IDeal } from '../models/Deal';

export class DealRepository {
  
  async findByDealId(
    dealId: number,
  ): Promise<IDeal[]> {
    const query: Record<string, unknown> = {
      'data.id': dealId,
    };

    return Deal.find(query);
  }

  async findByUserId(
    userId: number,
  ): Promise<IDeal[]> {
    const query: Record<string, unknown> = {
      'data.user_id.id': userId,
    };

    return Deal.find(query);
  }

  async saveAll(
    deals: Array<{ data: Object }>
  ): Promise<IDeal[]> {
    if (deals.length === 0) {
      return [];
    }

    const dealsToInsert = deals.map((deal) => ({
      data: deal.data,
    }));

    return Deal.insertMany(dealsToInsert);
  }

}

export default new DealRepository();

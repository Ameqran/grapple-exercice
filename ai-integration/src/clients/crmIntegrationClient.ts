import config from '../config';

const baseUrl = config.crmIntegrationURL;

interface Deal {
  id: string;
  data: Record<string, unknown>;
}

interface GetDealsByUserIdResponse {
  count: number;
  deals: Deal[];
}

const request = async <T>(
  path: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>
): Promise<T> => {
  if (!baseUrl) {
    throw new Error('CRM Integration URL is not configured. Please set CRM_INTEGRATION_URL environment variable.');
  }

  const url = `${baseUrl}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(
      `Failed to connect to CRM Integration API: ${errorMessage}. URL: ${url}`
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(
      `CRM Integration API request failed: ${response.status} ${response.statusText}. ${errorText}`
    );
  }

  return response.json() as Promise<T>;
};

export const getDealsByUserId = async (
  userId: number
): Promise<GetDealsByUserIdResponse> => {
  if (!userId || isNaN(userId)) {
    throw new Error('Invalid user ID: must be a valid number');
  }

  return request<GetDealsByUserIdResponse>(
    `/crm/api/v1/deals/user/${userId}`,
    'GET'
  );
};


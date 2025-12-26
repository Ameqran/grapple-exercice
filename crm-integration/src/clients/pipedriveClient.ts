import config from '../config';

interface PipedriveResponse<T> {
  success: boolean;
  data: T;
}

const request = async <T>(
  path: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>
): Promise<T> => {
  // Validate configuration
  if (!config.pipedrive.domain || !config.pipedrive.apiToken) {
    throw new Error(
      'Pipedrive configuration is missing. Please set PIPEDRIVE_DOMAIN and PIPEDRIVE_API_TOKEN environment variables.'
    );
  }

  const baseUrl = `https://${config.pipedrive.domain}/api/v1`;
  const url = `${baseUrl}${path}?api_token=${config.pipedrive.apiToken}`;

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
      `Failed to connect to Pipedrive API: ${errorMessage}. Please check your PIPEDRIVE_DOMAIN (${config.pipedrive.domain}) and network connectivity.`
    );
  }

  if (!response.ok) {
    throw new Error(`Pipedrive request failed: ${response.status}`);
  }

  const payload = (await response.json()) as PipedriveResponse<T>;
  if (!payload.success) {
    throw new Error('Pipedrive response indicated failure');
  }

  return payload.data;
};

export const getAllDeals = () => {
  return request<Array<Record<string, unknown>>>('/deals', 'GET');
};

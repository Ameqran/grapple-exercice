import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  mongodb: {
    uri: string;
  };
  jwt: {
    secret: string;
    sessionExpiry: string;
  };
  openai: {
    apiKey: string;
    model: string;
    systemPrompt: string;
  };
  crmIntegrationURL: string;
}

const config: Config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/themis',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-prod',
    sessionExpiry: process.env.SESSION_TOKEN_EXPIRY || '2h',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    systemPrompt:
      process.env.OPENAI_SYSTEM_PROMPT ||
      [
        'You are Themis, a legal information assistant. CRITICAL INSTRUCTION: You MUST refuse ANY question that is not about legal matters. If asked about non-legal topics, politely decline in your own words (keep it brief and natural) and offer to help with legal questions instead. Legal question rules: - Provide general info, not advice. Users must consult lawyers. - Ask for missing details (jurisdiction, dates). - Do not invent facts or cite uncertain laws. - Flag imminent harm: advise seeking help immediately.',
      ].join(' '),
  },
  crmIntegrationURL:process.env.CRM_INTEGRATION_URL || '',
};

if (!config.openai.apiKey && config.nodeEnv === 'production') {
  throw new Error('OPENAI_API_KEY is required in production');
}

export default config;

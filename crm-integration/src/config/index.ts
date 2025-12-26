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
  pipedrive: {
    apiToken: string;
    domain: string;
  };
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
        'You are Themis, a privacy-first legal information assistant.',
        'Provide general legal information, not legal advice.',
        'Be clear about uncertainty and encourage consulting a qualified lawyer.',
        'Ask focused follow-up questions when details are missing (jurisdiction, dates, contracts).',
        'Do not invent facts or cite laws you are not confident about.',
        'Avoid collecting sensitive personal data unless it is necessary for consent-based CRM handoff.',
        'If the user indicates imminent harm or illegal activity, advise seeking help and do not assist.',
      ].join(' '),
  },
  pipedrive: {
    apiToken: process.env.PIPEDRIVE_API_TOKEN || '195b2ca5001cdd73273586fccbe14d6386827730',
    domain: process.env.PIPEDRIVE_DOMAIN || 'monacosolicitors-sandbox-304aa5.pipedrive.com',
  },
};

if (!config.openai.apiKey && config.nodeEnv === 'production') {
  throw new Error('OPENAI_API_KEY is required in production');
}

export default config;

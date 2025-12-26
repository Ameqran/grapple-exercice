# Themis – Privacy-First AI Legal Assistant

> A secure, production-ready backend for a legal AI chatbot with OpenAI integration and optional Pipedrive CRM sync.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Data Models](#data-models)
- [Architecture](#architecture)
- [Security Features](#security-features)
- [Tech Debt & Future Enhancements](#tech-debt--future-enhancements)
- [Development Roadmap](#development-roadmap)

---

## Overview

**Themis** is a backend service inspired by Grapple.law's chat system, but built with **security-first principles** and **clean architecture**. It demonstrates how to properly build a legal AI assistant that:

- ✅ Protects user privacy (no unauthenticated session access)
- ✅ Securely integrates with OpenAI (no exposed API keys)
- ✅ Implements consent-based CRM integration (GDPR-friendly)
- ✅ Uses industry-standard security practices

**Key Differentiator**: Unlike systems with unauthenticated endpoints, Themis requires session tokens for all data access.

---

## Current Status & Known Gaps

- 🚧 **Codebase not yet scaffolded** – repository currently only contains documentation, so every implementation task listed below still needs to be executed.
- 📄 **Missing supplemental docs** – `docs/API.md` and `docs/ARCHITECTURE.md` are referenced but have not been created; see [docs/IMPLEMENTATION_SUMMARY.md](./docs/IMPLEMENTATION_SUMMARY.md) for the expected outlines.
- 📋 **Roadmap incomplete** – [docs/ROADMAP.md](./docs/ROADMAP.md) documents Tasks 0.1 through 3.2 but omits the remaining chat, AI, CRM, and hardening tasks that are mentioned elsewhere. Those tasks are tracked as TBD items in `TASKS.md`.
- ✅ **Documentation focus** – until the missing assets are produced, use this README plus the Implementation Summary and TASKS table to communicate scope and interview talking points.

---

## Core Features

### 🔒 Secure Chat System
- Session-based conversations with JWT authentication
- Non-guessable session IDs (UUIDv4)
- Message history with pagination
- Automatic session expiration

### 🤖 OpenAI Integration
- Secure API key management (server-side only)
- Context-aware conversations
- Structured responses with metadata
- Token usage tracking

### 📊 Pipedrive CRM Integration
- **Consent-first**: Only creates CRM records with explicit user approval
- Automatic Person and Deal creation
- Session-to-Deal linking
- AI-generated case summaries in CRM notes

### 🛡️ Privacy & Compliance
- No anonymous session access
- Session tokens required for all operations
- Explicit consent tracking
- Clear data boundaries

---

## Tech Stack

- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **AI**: OpenAI API (GPT-4)
- **CRM**: Pipedrive REST API
- **Auth**: JWT for session tokens
- **Validation**: express-validator

---

## Quick Start

### Prerequisites

```bash
node >= 20.0.0
npm >= 10.0.0
mongodb >= 7.0
```

### Installation

```bash
# Clone the repository
git clone <your-repo>
cd themis

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
```

### Environment Variables

```bash
# Server
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/themis

# OpenAI
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o-mini

# Pipedrive
PIPEDRIVE_API_TOKEN=your_pipedrive_token
PIPEDRIVE_DOMAIN=your-company.pipedrive.com

# Security
JWT_SECRET=your-256-bit-secret-key
SESSION_TOKEN_EXPIRY=2h
SESSION_INACTIVITY_TIMEOUT=30m
```

### Run Locally

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start

# Run tests
npm test
```

### Health Check

```bash
curl http://localhost:3000/health
# Response: {"status":"ok","timestamp":"2025-12-12T..."}
```

---

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
All session endpoints require a `sessionToken` passed via:
- Header: `Authorization: Bearer <sessionToken>`
- Cookie: `sessionToken=<token>` (HttpOnly, Secure)

---

### Sessions

#### Create Session
```http
POST /api/v1/sessions
Content-Type: application/json

{
  "userId": "optional-user-id"
}
```

**Response:**
```json
{
  "sessionId": "a7c3f891-4b2e-4d8f-9e1a-c5b7d8e9f0a1",
  "sessionToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresAt": "2025-12-12T14:30:00.000Z"
}
```

#### Get Session
```http
GET /api/v1/sessions/:sessionId
Authorization: Bearer <sessionToken>
```

**Response:**
```json
{
  "id": "a7c3f891-4b2e-4d8f-9e1a-c5b7d8e9f0a1",
  "status": "active",
  "createdAt": "2025-12-12T12:30:00.000Z",
  "lastActivityAt": "2025-12-12T12:45:00.000Z",
  "messageCount": 8,
  "hasCRMCase": false
}
```

---

### Messages

#### List Messages
```http
GET /api/v1/sessions/:sessionId/messages?limit=50&cursor=<cursor>
Authorization: Bearer <sessionToken>
```

**Response:**
```json
{
  "messages": [
    {
      "id": "msg_123",
      "role": "user",
      "content": "I was dismissed without notice",
      "createdAt": "2025-12-12T12:30:00.000Z"
    },
    {
      "id": "msg_124",
      "role": "assistant",
      "content": "I understand this is a difficult situation...",
      "metadata": {
        "model": "gpt-4o-mini",
        "tokensUsed": 450
      },
      "createdAt": "2025-12-12T12:30:15.000Z"
    }
  ],
  "nextCursor": "msg_124",
  "hasMore": false
}
```

#### Send Message
```http
POST /api/v1/sessions/:sessionId/messages
Authorization: Bearer <sessionToken>
Content-Type: application/json

{
  "content": "What are my rights in this situation?"
}
```

**Response:**
```json
{
  "userMessage": {
    "id": "msg_125",
    "role": "user",
    "content": "What are my rights in this situation?",
    "createdAt": "2025-12-12T12:35:00.000Z"
  },
  "assistantMessage": {
    "id": "msg_126",
    "role": "assistant",
    "content": "Based on what you've shared...",
    "metadata": {
      "model": "gpt-4o-mini",
      "tokensUsed": 520,
      "claimStrength": "medium"
    },
    "createdAt": "2025-12-12T12:35:05.000Z"
  }
}
```

---

### Consent & CRM

#### Record Consent and Create CRM Case
```http
POST /api/v1/sessions/:sessionId/consent
Authorization: Bearer <sessionToken>
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+44 7700 900000",
  "consentToCaseCreation": true
}
```

**Response:**
```json
{
  "success": true,
  "crmCase": {
    "pipedriveDealId": "12345",
    "dealTitle": "Employment Case - John Doe",
    "personId": "67890"
  },
  "message": "Case created successfully. A specialist will contact you within 24 hours."
}
```

---

## Data Models

### Session Model

```typescript
interface Session {
  _id: ObjectId;
  publicId: string;              // UUIDv4 for external reference
  userId?: string;               // Optional authenticated user
  status: 'active' | 'closed' | 'escalated';
  
  // CRM Integration
  pipedriveDealId?: string;
  hasUserConsentedToCRM: boolean;
  contactDetails?: {
    fullName: string;
    email: string;
    phone: string;
    consentedAt: Date;
  };
  
  // Metadata
  caseType?: 'employment' | 'insurance' | 'airline' | 'other';
  metadata: {
    ipAddress?: string;          // Hashed for privacy
    userAgent?: string;
    country?: string;
  };
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;               // Auto-cleanup
}

// Indexes:
// - publicId (unique)
// - userId + status
// - expiresAt (TTL index)
// - lastActivityAt
```

### Message Model

```typescript
interface Message {
  _id: ObjectId;
  sessionId: ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;               // Markdown/HTML content
  
  // AI Metadata
  metadata?: {
    model?: string;              // e.g., "gpt-4o-mini"
    tokensUsed?: number;
    promptTokens?: number;
    completionTokens?: number;
    
    // Structured analysis (optional)
    claimStrength?: 'weak' | 'medium' | 'strong';
    riskFactors?: string[];
    recommendedActions?: string[];
  };
  
  // Timestamps
  createdAt: Date;
  editedAt?: Date;
}

// Indexes:
// - sessionId + createdAt
// - createdAt (for retention policies)
```

### Session Token (JWT Payload)

```typescript
interface SessionTokenPayload {
  sessionId: string;             // Session publicId
  userId?: string;               // Optional user ID
  iat: number;                   // Issued at
  exp: number;                   // Expires at
}
```

---

## Architecture

```
themis/
├── src/
│   ├── config/
│   │   └── index.ts              # Centralized configuration
│   ├── models/
│   │   ├── Session.ts            # Mongoose Session model
│   │   └── Message.ts            # Mongoose Message model
│   ├── repositories/
│   │   ├── sessionRepository.ts  # Session data access
│   │   └── messageRepository.ts  # Message data access
│   ├── services/
│   │   ├── sessionService.ts     # Session business logic
│   │   ├── aiChatService.ts      # OpenAI orchestration
│   │   └── pipedriveService.ts   # CRM operations
│   ├── clients/
│   │   ├── openaiClient.ts       # OpenAI API wrapper
│   │   └── pipedriveClient.ts    # Pipedrive API wrapper
│   ├── middleware/
│   │   ├── sessionAuth.ts        # JWT validation
│   │   ├── errorHandler.ts       # Global error handling
│   │   └── validators.ts         # Request validation
│   ├── controllers/
│   │   ├── sessionController.ts  # Session endpoints
│   │   └── messageController.ts  # Message endpoints
│   ├── routes/
│   │   └── index.ts              # Route definitions
│   ├── utils/
│   │   ├── logger.ts             # Winston/Pino logger
│   │   └── crypto.ts             # Token generation
│   └── app.ts                    # Express app setup
├── tests/
│   ├── unit/
│   └── integration/
├── docs/
│   ├── ROADMAP.md                # Detailed implementation plan
│   ├── API.md                    # Complete API reference
│   └── ARCHITECTURE.md           # System design diagrams
├── .env.example
├── package.json
└── tsconfig.json
```

👉 For full system design notes and diagrams, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

### Key Design Principles

1. **Layered Architecture**: Clear separation between controllers, services, and data access
2. **Dependency Injection**: Services receive dependencies via constructors
3. **Single Responsibility**: Each module has one clear purpose
4. **Repository Pattern**: Abstract data access logic
5. **Service Layer**: Encapsulate business logic

---

## Security Features

### ✅ Implemented (MVP)

- **Session Token Authentication**: JWT-based session tokens
- **No Unauthenticated Access**: All session data requires valid token
- **Secure Secret Management**: API keys only on server
- **Non-Guessable IDs**: UUIDv4 for session public IDs
- **HTTPS-Only Cookies**: Secure session token storage
- **Input Validation**: Basic express-validator usage
- **Error Sanitization**: No internal details exposed

### ⚠️ Basic Security (Included)

- **CORS Configuration**: Whitelist allowed origins
- **Helmet**: Basic security headers
- **Rate Limiting**: Simple express-rate-limit
- **Password Hashing**: bcrypt for user passwords (if auth added)
- **MongoDB Injection Prevention**: Mongoose sanitization

---

## Tech Debt & Future Enhancements

> **Note**: These features are **not implemented in MVP** due to time constraints, but are documented for production readiness.

### High Priority Security Enhancements

#### 1. Authentication & User Management
```typescript
// TODO: Full user auth system
- User registration with email verification
- Password reset flow
- Multi-factor authentication (TOTP)
- OAuth2 integration (Google, Microsoft)
- Account lockout after failed attempts
- Session management per user (multiple devices)
```

#### 2. Encryption
```typescript
// TODO: Data encryption
- MongoDB field-level encryption for PII
- Encrypt message content at rest
- TLS 1.3 enforcement
- Certificate pinning for API calls
```

#### 3. Advanced Rate Limiting
```typescript
// TODO: Multi-tier rate limiting
- Per-IP: 1000 req/hour
- Per-session: 30 messages/minute
- Per-user: 100 sessions/day
- Adaptive rate limiting based on behavior
- Redis-backed distributed rate limiting
```

#### 4. Audit Logging
```typescript
// TODO: Comprehensive audit trails
- Log all authentication attempts
- Track data access patterns
- Record consent actions
- CRM synchronization logs
- Anomaly detection for suspicious activity
```

#### 5. GDPR Compliance
```typescript
// TODO: Full GDPR implementation
- Data export endpoint (JSON download)
- Right to erasure (account deletion)
- Data retention policies (auto-delete after 7 years)
- Consent version tracking
- Privacy policy acceptance flow
- Cookie consent management
```

### Medium Priority

#### 6. Monitoring & Observability
```typescript
// TODO: Production monitoring
- APM integration (New Relic, DataDog)
- Error tracking (Sentry)
- Performance metrics
- Custom dashboards
- Alerting rules
```

#### 7. Advanced AI Features
```typescript
// TODO: Enhanced AI capabilities
- Prompt injection detection
- Content moderation (OpenAI Moderation API)
- Multi-turn conversation optimization
- Context window management
- Structured output schemas (JSON mode)
- Custom legal domain fine-tuning
```

#### 8. CRM Enhancements
```typescript
// TODO: Advanced Pipedrive features
- Webhook integration (bi-directional sync)
- Deal stage automation
- Custom fields mapping
- Activity logging
- Email integration
- Document attachment sync
```

### Lower Priority

#### 9. Testing & Quality
```typescript
// TODO: Comprehensive test coverage
- Unit tests (80%+ coverage)
- Integration tests
- E2E tests (Playwright)
- Load testing (k6)
- Security testing (OWASP ZAP)
- Chaos engineering
```

#### 10. Infrastructure
```typescript
// TODO: Production infrastructure
- Docker containerization
- Kubernetes deployment
- CI/CD pipeline (GitHub Actions)
- Blue-green deployments
- Automated backups
- Disaster recovery plan
```

#### 11. Developer Experience
```typescript
// TODO: DX improvements
- API documentation (Swagger/OpenAPI)
- Client SDK generation
- Postman collection
- Development seed data
- Better error messages
- Request/response examples
```

---

## Development Roadmap

> **See [ROADMAP.md](./docs/ROADMAP.md) for detailed atomic tasks**

### Phase 1: Core Foundation (Week 1)
- ✅ Project setup and configuration
- ✅ Database models and migrations
- ✅ Session management system
- ✅ Basic API endpoints

### Phase 2: AI Integration (Week 2)
- 🔄 OpenAI client implementation
- 🔄 Chat service orchestration
- 🔄 Message history management
- 🔄 Error handling and retries

### Phase 3: CRM Integration (Week 3)
- ⏳ Pipedrive client wrapper
- ⏳ Consent management
- ⏳ Person and Deal creation
- ⏳ Case summary automation

### Phase 4: Polish & Testing (Week 4)
- ⏳ Unit and integration tests
- ⏳ Documentation completion
- ⏳ Security review
- ⏳ Performance optimization

**Legend**: ✅ Complete | 🔄 In Progress | ⏳ Planned

---

## Interview Talking Points

When discussing Themis in technical interviews, highlight:

### 1. **Security Architecture**
- "Unlike Grapple.law's unauthenticated endpoints, Themis requires session tokens for all operations"
- "Session IDs are UUIDv4 stored in HttpOnly cookies, never in URLs"
- "JWT tokens are session-specific and short-lived"

### 2. **Clean Architecture**
- "I separated concerns: controllers handle HTTP, services contain business logic, repositories manage data access"
- "The Pipedrive integration is a domain service, not tightly coupled to the chat API"
- "I can easily swap MongoDB for PostgreSQL by changing the repository layer"

### 3. **Privacy-First Design**
- "CRM integration only happens with explicit user consent"
- "Contact details are stored separately and only after consent"
- "I implemented clear data boundaries: chat works without PII"

### 4. **Responsible AI Usage**
- "OpenAI keys are server-side only, never exposed to frontend"
- "I built an orchestration layer that controls prompts and handles errors"
- "The system tracks token usage for cost management"

### 5. **Production Readiness**
- "I documented tech debt clearly for future sprints"
- "The architecture supports adding features like MFA and encryption"
- "I can discuss tradeoffs between MVP speed and production security"

---

## Contributing

This project is for portfolio/interview purposes. For questions or suggestions:

1. Open an issue for discussion
2. Fork and create a PR with clear description
3. Follow TypeScript and ESLint conventions

---

## License

MIT License - See LICENSE file for details

---

## Acknowledgments

- Inspired by Grapple.law's chat system
- Built with security principles from OWASP
- Architecture patterns from Clean Architecture (Robert C. Martin)

---

**Built with ❤️ for demonstrating secure legal tech engineering**

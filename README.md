# EXERCICE Basic Architecture

```mermaid
graph TD
    User[End User : Browser / Chat UI]
    CRM_INTEGRATION_SERVICE[Service 2 - Pipedrive Integration: Node.js + Express]
    AI_INTEGRATION_SERVICE[Service 1 - OpenAI Integration: Node.js + Express]
    Mongo[(MongoDB: Deals & Session & Message Store)]
    OpenAI[(OpenAI API)]
    Pipedrive[(Pipedrive API)]

    User --> |Initiate a chat| AI_INTEGRATION_SERVICE
    AI_INTEGRATION_SERVICE --> |HTTPS REST| CRM_INTEGRATION_SERVICE
    CRM_INTEGRATION_SERVICE --> Mongo
    AI_INTEGRATION_SERVICE --> Mongo
    AI_INTEGRATION_SERVICE -->|HTTPS REST + Context + Prompt| OpenAI
    CRM_INTEGRATION_SERVICE --> |Sync Deals| Pipedrive
    Pipedrive --> CRM_INTEGRATION_SERVICE
    OpenAI -->|Response + Tokens| AI_INTEGRATION_SERVICE

```
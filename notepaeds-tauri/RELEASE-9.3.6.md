# NotePaeds 9.3.6

The signed application update feed is restored for existing installations. It publishes the verified executable with an Ed25519 signature and SHA256 checksum; the private signing key remains local. Application releases and the clinical library remain separate.

Gemini is supported for document drafting, reviewed ICD-10 suggestions and leaflet images. Save a Gemini API key under Tools > AI & coding > AI connection. API keys are encrypted using Windows DPAPI and are excluded from notes, exports, source and release packages. A saved key takes priority over environment variables. Existing OpenAI keys continue to select OpenAI; Gemini keys select Google. No automatic provider fallback occurs.

Clinical text must still be reviewed and explicitly submitted. Saving a key does not enable background uploading or automatic insertion of generated clinical content. Google AI Studio sign-in creates/manages the key; NotePaeds does not use Google account passwords or browser cookies. API access and quota are separate from consumer subscriptions.

Default Gemini models: gemini-2.5-flash for text and gemini-2.5-flash-image for images. GEMINI_MODEL and GEMINI_IMAGE_MODEL may override these locally. Incomplete, blocked or empty results are rejected and the existing draft is retained.

Account-specific Gemini connection and billing cannot be verified until a key is configured. No real patient data is used in automated checks.

# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | :white_check_mark: |

## Security & COPPA Privacy Boundaries

LittleMinds (`creova-gif/littleminds`) is designed as a Zero-PII educational platform for children:
- **Zero Child PII:** Authentication uses anonymous 3-icon passcodes hashed with salted SHA-256 (`SHA256(icon1:icon2:icon3:salt)`). No child names, emails, or passwords are collected.
- **Rate Limiting:** Passcode authentication endpoints enforce strict per-IP rate limiting (5 attempts/minute).
- **Content Filtering:** Shared project payloads and code blocks are sanitized by an automated profanity and PII filter (`shared/lib/profanityFilter.ts`).
- **Loop Execution Guard:** Client-side code execution injects an AST loop counter (`LOOP_TIMEOUT` at 5,000 iterations) to prevent browser denial-of-service.
- **Zero Secrets in Git:** Never commit `.env` files, API keys, or tokens. Use `.env.example` as the configuration template.

## Reporting a Vulnerability

Please report suspected security or child-privacy vulnerabilities privately to **creativeinnovationspace@gmail.com**. Do not open public GitHub issues for security vulnerabilities. We acknowledge reports within 48 hours and prioritize remediation immediately.

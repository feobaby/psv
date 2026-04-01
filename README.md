Product Specification Document (Spec)

1. Overview
   PSV-AI is an autonomous AI agent that performs Primary Source Verification (PSV) for healthcare professionals by navigating licensing board portals, extracting credential data, validating records, and generating audit-ready compliance reports.
   The system uses:
   LLM-based reasoning for workflow orchestration
   Deterministic validation engine for compliance logic
   Cloud-hosted browser infrastructure (e.g., Steel)
   Human-in-the-loop review for flagged cases

2. Problem Statement
   Healthcare credential verification is:
   Manual
   Repetitive
   Time-sensitive
   Compliance-heavy
   Prone to human error
   Hospitals and staffing agencies must verify:
   Licensure status
   Degree authenticity
   Expiry dates
   Sanctions
   Current process:
   Manual portal navigation
   Screenshot evidence collection
   Spreadsheet tracking
   Email follow-ups
   This is slow, expensive, and not scalable.

3. Goals
   Primary Goals
   Automate ≥80% of PSV workflows
   Reduce average verification time by 60%
   Maintain audit-grade documentation
   Minimize false positives/negatives
   Secondary Goals
   Provide structured API for credentialing orgs
   Enable multi-jurisdiction scaling
   Provide analytics dashboard

4. Non-Goals
   Replacing human final sign-off
   Bypassing legal access restrictions
   Acting as a medical licensure authority

5. System Architecture
   High-Level Architecture
   User Upload
   ↓
   Document Extraction Agent
   ↓
   Verification Orchestrator (LLM)
   ↓
   Browser Execution Layer (Steel)
   ↓
   Validation Engine
   ↓
   Risk Classification
   ↓
   Report Generator
   ↓
   Human Review (if flagged)

API Request / Bulk Import / Scheduled Job
↓
Verification Orchestrator
↓
Browser Execution Layer (Steel + Playwright)
↓
Validation Engine
↓
Risk Classification
↓
Report Generator
↓
Human Review (if flagged) → Webhook/Notification back to caller

6. Core Components
   6.1 Document Extraction Module
   Inputs:
   PDF license
   Degree certificate
   Resume
   Government ID
   Responsibilities:
   Extract structured fields:
   License number
   Issuing authority
   Expiry date
   Institution
   Graduation year
   Validate format
   Normalize data
   Tech:
   LLM + structured extraction
   Regex validation

6.2 Verification Orchestrator (Agent Brain)
Responsibilities:
Determine which portal to visit
Sequence verification steps
Retry failed attempts
Decide escalation
Uses:
Tool-calling LLM
Deterministic fallback logic

6.3 Browser Execution Layer
Uses:
Steel
Responsibilities:
Launch persistent browser session
Navigate licensing portals
Handle JS-heavy pages
Extract DOM content
Capture timestamped screenshots
Return structured JSON output
Why Steel:
Managed cloud browser
Anti-detection handling
Scalable sessions
Production stability
Fallback option:
Playwright self-hosted

6.4 Validation Engine
Deterministic logic:
Compare extracted license number vs registry result
Check expiry date against current date
Validate status:
Active
Suspended
Revoked
Detect discrepancies
Outputs:
PASS
FAIL
REVIEW_REQUIRED

6.5 Risk Classification
Assigns risk score based on:
Mismatch severity
Expired license window
Incomplete data
Portal extraction confidence

6.6 Compliance Report Generator
Generates:
Markdown
PDF
Structured JSON
Includes:
Timestamp
Source URL
Screenshot proof
Extracted values
Validation results
Risk score
Audit-ready.

7. Human-in-the-Loop Flow
   Triggered when:
   CAPTCHA blocks automation
   Portal unavailable
   Data mismatch detected
   Low-confidence extraction
   Human reviewer:
   Reviews evidence
   Overrides result
   Adds notes
   Finalizes case

8. Security & Compliance
   HIPAA / PHIPA compliant storage
   Encrypted credential storage
   Role-based access control
   Full audit logs
   Immutable verification records

9. Metrics
   Average verification time
   Automation success rate
   Human escalation rate
   Portal failure rate
   False discrepancy rate

10. Scaling Strategy
    Phase 1:
    Support 5 major state/provincial boards
    Phase 2:
    Add international verification
    Phase 3:
    API-based integration with:
    Hospitals
    Staffing agencies
    Telehealth platforms
11. Risks
    Portal UI changes
    Bot detection escalation
    Legal automation constraints
    Regulatory updates
    Cross-border verification variability
    Mitigation:
    Portal monitoring layer
    Selector health checks
    Automated regression tests
    Legal review

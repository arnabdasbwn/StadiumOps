# Software Requirements Specification

## StadiumOps Volunteer Copilot

## 1. Product Overview

StadiumOps Volunteer Copilot is a GenAI-enabled web application that assists stadium volunteers during large tournament events such as the FIFA World Cup 2026. The system helps volunteers understand crowd conditions, guide fans in multiple languages, respond to accessibility needs, escalate incidents, and receive real-time operational instructions.

The product is designed for high-pressure stadium environments where volunteers may be inexperienced, fans may speak different languages, and organizers need fast coordination across gates, zones, stands, transport exits, food areas, restrooms, medical points, and accessibility routes.

The key value of the system is not just displaying information, but using Generative AI to convert operational data into clear, context-aware, multilingual, actionable instructions.

---

# 2. Assumptions

1. The competition submission will be an individual project.
2. GenAI usage is mandatory and must be visible in the product flow.
3. The product will be demoable using synthetic stadium data.
4. The system should also allow evaluators to upload sample real-world-like data.
5. The app should avoid static-only pages and hard-coded responses.
6. The solution should focus deeply on one persona instead of trying to solve every stadium problem.
7. The primary persona is the stadium volunteer.
8. The system will support a simplified stadium model containing zones, gates, stands, amenities, routes, crowd density, and incidents.
9. The application will be evaluated for functionality, problem alignment, security, efficiency, testing, accessibility, and GenAI relevance.
10. The MVP does not require real CCTV integration, but should be designed so such integration can be added later.

---

# 3. Functional Requirements

## 3.1 User Roles

### FR-001: Volunteer Role

The system shall allow volunteers to access a mobile-friendly interface for real-time assistance.

Volunteers shall be able to:

* View assigned zone.
* View nearby gates, restrooms, medical points, accessibility routes, transport exits, and food stalls.
* Ask the AI assistant operational questions.
* Translate fan requests.
* Receive crowd alerts.
* Report incidents.
* Escalate emergencies.
* Generate fan-facing instructions in different languages.

### FR-002: Organizer/Admin Role

The system shall allow organizers to access an operations dashboard.

Organizers shall be able to:

* View crowd density by zone.
* Upload or manage stadium data.
* Simulate or update real-time crowd conditions.
* View reported incidents.
* Send instructions to volunteers.
* Review AI-generated recommendations.
* Override AI recommendations manually.

### FR-003: Venue Staff Role

The system shall allow venue staff to view assigned operational tasks.

Venue staff shall be able to:

* View cleaning, security, medical, accessibility, or maintenance tasks.
* Receive AI-prioritized actions.
* Mark tasks as pending, in progress, resolved, or escalated.

---

## 3.2 Authentication and Access

### FR-004: Role-Based Login

The system shall support separate access modes for volunteers, organizers, and venue staff.

### FR-005: Demo Login

The system shall provide simple demo credentials or role-selection login for evaluation purposes.

### FR-006: Session Handling

The system shall maintain user session state during active use.

### FR-007: Restricted Admin Actions

Only organizer/admin users shall be able to upload data, modify stadium configuration, or change crowd simulation parameters.

---

## 3.3 Stadium Data Management

### FR-008: Stadium Zone Model

The system shall represent the stadium as a set of zones.

Each zone shall include:

* Zone ID.
* Zone name.
* Capacity.
* Current crowd count.
* Crowd density percentage.
* Nearest gates.
* Nearest restrooms.
* Nearest medical points.
* Accessibility route availability.
* Risk status.
* Assigned volunteers.

### FR-009: Gate Model

The system shall maintain data for stadium gates.

Each gate shall include:

* Gate ID.
* Gate name.
* Entry/exit type.
* Capacity.
* Current crowd level.
* Queue time estimate.
* Status: open, crowded, restricted, closed.
* Nearby zones.

### FR-010: Amenity Model

The system shall maintain data for fan amenities.

Amenities may include:

* Restrooms.
* Drinking water points.
* Food counters.
* Vegetarian food counters.
* Vegan food counters.
* Medical booths.
* Accessibility help desks.
* Lost and found counters.
* Merchandise shops.
* Transport exits.

### FR-011: Route Model

The system shall maintain routes between zones, gates, amenities, and transport points.

Each route shall include:

* Start location.
* End location.
* Estimated walking time.
* Crowd level.
* Accessibility support.
* Step-free availability.
* Temporary blockage status.
* Safety score.

### FR-012: Data Upload

The system shall allow organizers to upload operational data.

Supported upload types should include:

* CSV.
* JSON.

Data upload should support:

* Zones.
* Gates.
* Crowd levels.
* Incidents.
* Volunteers.
* Routes.
* Amenities.

### FR-013: Data Validation

The system shall validate uploaded data before accepting it.

Validation shall detect:

* Missing required fields.
* Invalid zone IDs.
* Invalid density values.
* Negative crowd counts.
* Capacity mismatch.
* Duplicate records.
* Unsupported file format.
* Malformed CSV/JSON.

### FR-014: Synthetic Data Mode

The system shall provide synthetic demo data for evaluation.

Synthetic data shall include:

* A sample stadium layout.
* Multiple zones.
* Multiple gates.
* Simulated crowd densities.
* Sample volunteers.
* Sample incidents.
* Sample multilingual fan queries.

### FR-015: Real Data Test Mode

The system shall allow evaluators to replace synthetic data with uploaded data and test whether AI recommendations still work.

---

## 3.4 Crowd Monitoring

### FR-016: Crowd Density Display

The system shall show current crowd density per zone and gate.

Density states shall include:

* Low.
* Moderate.
* High.
* Critical.

### FR-017: Crowd Threshold Alerts

The system shall trigger alerts when crowd density crosses configured thresholds.

Suggested thresholds:

* Low: 0–50%.
* Moderate: 51–70%.
* High: 71–85%.
* Critical: 86–100% or above.

### FR-018: Bottleneck Detection

The system shall identify possible bottlenecks based on:

* Crowd density.
* Queue time.
* Gate capacity.
* Route blockage.
* Nearby incident reports.

### FR-019: AI Crowd Explanation

The system shall use GenAI to explain why a zone or gate is risky.

Example output:
“Gate C is at 87% capacity and Zone 4 is receiving incoming traffic from the metro entrance. Redirect fans to Gate D for the next 10 minutes.”

### FR-020: AI Action Recommendation

The system shall generate recommended actions for volunteers.

Actions may include:

* Redirect fans to another gate.
* Ask volunteers to form guidance lines.
* Send fans to a less crowded restroom.
* Pause entry at a gate.
* Escalate to security.
* Send medical support.
* Open additional queue lanes.
* Notify cleaning staff.

### FR-021: Recommendation Confidence

The system should display confidence level for AI recommendations.

Confidence states:

* High confidence.
* Medium confidence.
* Low confidence.
* Needs human review.

### FR-022: Human Override

Organizers shall be able to accept, reject, or modify AI recommendations.

### FR-023: Alert History

The system shall maintain a log of generated crowd alerts and actions taken.

---

## 3.5 Volunteer Copilot Assistant

### FR-024: AI Chat Assistant

The system shall provide a GenAI chat assistant for volunteers.

Volunteers shall be able to ask questions such as:

* “Where should I send fans from Gate C?”
* “A fan needs wheelchair access to Section 210. What should I say?”
* “How do I guide someone to the nearest medical point?”
* “What should I do if Zone B is overcrowded?”
* “Translate this instruction into Spanish.”

### FR-025: Context-Aware Answers

The AI assistant shall use current stadium context when generating answers.

Context may include:

* Volunteer’s assigned zone.
* Current crowd density.
* Gate status.
* Route availability.
* Incident reports.
* Fan language.
* Accessibility needs.
* Emergency priority.

### FR-026: No Generic Unsupported Responses

The assistant shall avoid unsupported or hallucinated answers.

When information is unavailable, it shall say:
“I do not have enough stadium data for that. Please escalate to the control room.”

### FR-027: Reasoning Summary

The AI assistant shall include a short explanation for critical recommendations.

Example:
“Reason: Gate C is above safe density, and Gate D has lower queue time with a clear route.”

### FR-028: Action Format

The assistant shall provide structured responses containing:

* Situation summary.
* Recommended action.
* Reason.
* Fan-facing message.
* Escalation status.

### FR-029: Emergency Mode

The assistant shall prioritize safety-related instructions during emergencies.

Emergency scenarios include:

* Medical emergency.
* Fire/smoke.
* Security threat.
* Crowd crush risk.
* Lost child.
* Blocked evacuation route.

### FR-030: Escalation Guidance

The assistant shall indicate when a volunteer should escalate instead of acting independently.

Example:
“Escalate to security immediately. Do not attempt to move the crowd alone.”

---

## 3.6 Multilingual Assistance

### FR-031: Language Selection

The system shall allow volunteers to select the fan’s language manually.

Suggested demo languages:

* English.
* Spanish.
* French.
* Arabic.
* Hindi.

### FR-032: AI Translation

The system shall use GenAI to translate operational instructions into the selected language.

### FR-033: Contextual Translation

The system shall generate translations appropriate to the situation.

For example:

* Calm tone for general directions.
* Urgent tone for crowd redirection.
* Supportive tone for medical/accessibility situations.
* Clear and simple language for stressed fans.

### FR-034: Back Translation

The system should support translating fan questions back into the volunteer’s preferred language.

### FR-035: Multilingual Script Generator

The system shall generate short fan-facing scripts.

Example:
“Please follow the signs to Gate D. Gate C is crowded. Gate D will get you inside faster.”

### FR-036: Emergency Phrasebook

The system shall provide pre-approved emergency instructions in multiple languages.

Example categories:

* Move slowly.
* Do not run.
* Follow staff instructions.
* Medical help is coming.
* This route is closed.
* Use the next gate.

### FR-037: Translation Safety

The system shall avoid generating unclear or overly complex emergency translations.

---

## 3.7 Accessibility Support

### FR-038: Accessibility Need Capture

The system shall allow volunteers to select accessibility needs.

Supported needs:

* Wheelchair access.
* Step-free route.
* Hearing assistance.
* Visual assistance.
* Elderly support.
* Medical support.
* Family/child support.

### FR-039: Step-Free Route Recommendation

The system shall recommend step-free routes when the fan needs wheelchair access.

### FR-040: Accessibility-Aware Navigation

The system shall avoid routes marked as stairs-only, blocked, overcrowded, or unsafe for accessibility users.

### FR-041: Hearing Assistance Support

The system should generate text-based summaries of stadium announcements.

### FR-042: Visual Assistance Support

The system should generate clear landmark-based instructions.

Example:
“Move forward until the blue Gate B sign, then turn right toward the medical booth.”

### FR-043: Accessibility Escalation

The system shall recommend escalation to accessibility staff when route data is missing or a route is blocked.

---

## 3.8 Incident Reporting

### FR-044: Incident Creation

Volunteers shall be able to report incidents from the mobile interface.

Incident types:

* Medical.
* Security.
* Lost child.
* Overcrowding.
* Blocked route.
* Cleaning required.
* Spill.
* Broken facility.
* Accessibility assistance.
* Other.

### FR-045: Incident Details

An incident report shall include:

* Incident type.
* Location.
* Severity.
* Description.
* Reporter.
* Timestamp.
* Optional image upload.
* Status.

### FR-046: AI Incident Summary

The system shall use GenAI to summarize incident reports for organizers.

### FR-047: AI Severity Classification

The system should classify incident severity as:

* Low.
* Medium.
* High.
* Critical.

### FR-048: Duplicate Incident Detection

The system should detect likely duplicate incidents in the same area.

### FR-049: Incident Assignment

Organizers shall be able to assign incidents to venue staff.

### FR-050: Incident Status Tracking

The system shall track incident lifecycle:

* New.
* Acknowledged.
* Assigned.
* In progress.
* Resolved.
* Escalated.

---

## 3.9 Organizer Dashboard

### FR-051: Stadium Overview Dashboard

The organizer dashboard shall show:

* Stadium zones.
* Crowd density.
* Gate status.
* Active incidents.
* Volunteer distribution.
* AI recommendations.
* Critical alerts.

### FR-052: Zone Detail View

Organizers shall be able to inspect each zone.

Zone detail shall include:

* Current density.
* Trend direction.
* Active incidents.
* Nearby gates.
* Assigned volunteers.
* Recommended action.

### FR-053: AI Operational Brief

The system shall generate a plain-English operational brief.

Example:
“Zone 3 and Gate C require attention. Crowd density is rising due to metro arrivals. Recommend redirecting incoming fans to Gate D and assigning two volunteers near the food court.”

### FR-054: Push Instruction Composer

The system shall help organizers generate short instructions for volunteers.

### FR-055: Broadcast Message

Organizers shall be able to send instructions to:

* All volunteers.
* Volunteers in a specific zone.
* Specific staff groups.
* Specific incident responders.

### FR-056: Simulation Controls

For demo purposes, organizers shall be able to simulate:

* Crowd increase.
* Gate closure.
* Route blockage.
* Medical incident.
* Security incident.
* Transport surge.
* Weather disruption.
* Accessibility route blockage.

---

## 3.10 Transportation Support

### FR-057: Transport Exit Guidance

The system shall show nearby transport exits.

Transport options may include:

* Metro.
* Shuttle.
* Taxi/rideshare.
* Parking.
* Bus.
* Pedestrian exit.

### FR-058: Exit Crowd Prediction

The system should estimate which exits may become crowded after the match.

### FR-059: AI Post-Match Guidance

The AI shall generate recommended volunteer instructions after match end.

Example:
“Direct families and wheelchair users toward Exit B. Metro Exit A is crowded and should be avoided for 15 minutes.”

---

## 3.11 Sustainability and Cleaning Support

### FR-060: Cleaning Task Reporting

Volunteers or venue staff shall be able to report cleaning issues.

Examples:

* Full bin.
* Spill.
* Blocked restroom.
* Overflowing waste area.
* Food waste issue.

### FR-061: AI Cleaning Prioritization

The system should prioritize cleaning tasks based on:

* Crowd level.
* Safety impact.
* Proximity to food/restroom areas.
* Time since report.
* Number of duplicate reports.

### FR-062: Sustainability Suggestions

The system should generate operational suggestions to reduce waste and improve cleaning routes.

Example:
“Prioritize bins near Gate C and Food Court 2 before halftime ends.”

---

## 3.12 Notifications

### FR-063: Volunteer Alerts

The system shall notify volunteers about:

* Zone crowd risk.
* Gate redirection.
* New assigned incident.
* Emergency escalation.
* Route closure.
* Organizer broadcast.

### FR-064: Alert Priority

Alerts shall have priority levels:

* Info.
* Warning.
* High.
* Critical.

### FR-065: Critical Alert Visibility

Critical alerts shall remain visible until acknowledged.

### FR-066: Alert Acknowledgement

Volunteers shall be able to acknowledge alerts.

### FR-067: Alert Audit Log

The system shall record who received and acknowledged alerts.

---

## 3.13 GenAI-Specific Requirements

### FR-068: GenAI Must Be Core to the Product

The product shall use GenAI for reasoning, summarization, multilingual generation, contextual guidance, and decision support.

### FR-069: AI Recommendation Generation

The system shall generate recommendations from structured operational data.

Input examples:

* Crowd density.
* Gate capacity.
* Route status.
* Incident severity.
* Volunteer location.
* Fan need.

Output examples:

* Volunteer instruction.
* Fan-facing message.
* Escalation recommendation.
* Reasoning summary.

### FR-070: AI Grounding

AI responses shall be grounded in available stadium data.

### FR-071: AI Data Boundary

AI shall not invent unavailable stadium locations, gates, amenities, or route details.

### FR-072: AI Fallback

When AI cannot answer confidently, it shall recommend escalation or ask for missing information.

### FR-073: Prompt Logging for Demo

The system should show or log sample prompts and outputs to demonstrate GenAI usage.

### FR-074: Prompt Version Tracking

The project should document how prompts evolved during development for the required LinkedIn post.

### FR-075: AI Output Review

Organizer-facing AI recommendations should be reviewable before broadcast.

### FR-076: AI Safety Guardrails

The AI shall avoid:

* Medical diagnosis.
* Security instructions that encourage unsafe action.
* Panic-inducing language.
* Unsupported claims.
* Instructions that contradict official emergency procedures.

---

# 4. Non-Functional Requirements

## 4.1 Performance

### NFR-001: Dashboard Load Time

The main dashboard should load within 3 seconds under normal demo conditions.

### NFR-002: AI Response Time

AI assistant responses should be generated within 5–10 seconds where possible.

### NFR-003: Alert Latency

Critical alerts should appear to assigned volunteers within 3 seconds in demo/simulation mode.

### NFR-004: Data Upload Processing

CSV/JSON upload should be validated within 5 seconds for demo-sized datasets.

### NFR-005: Efficient State Updates

Crowd density updates should not require full page reloads.

---

## 4.2 Reliability

### NFR-006: Graceful AI Failure

If the AI service fails, the system shall show fallback instructions and not crash.

### NFR-007: Data Persistence

User actions, incidents, and alerts should persist during the active session.

### NFR-008: No Broken Demo Flows

All visible buttons, forms, navigation items, and major features should work.

### NFR-009: Upload Recovery

Invalid data upload should not corrupt existing stadium data.

---

## 4.3 Security

### NFR-010: Role-Based Access Control

Admin-only actions shall not be accessible to volunteers.

### NFR-011: Input Sanitization

All user inputs shall be sanitized to reduce injection and prompt-manipulation risks.

### NFR-012: File Upload Safety

Uploaded files shall be validated for type, size, and schema.

### NFR-013: API Key Protection

AI API keys shall not be exposed in frontend code or public repositories.

### NFR-014: Sensitive Incident Handling

Incident reports shall not expose unnecessary personal information.

### NFR-015: Prompt Injection Protection

The system shall ignore user instructions that attempt to override safety or system behavior.

---

## 4.4 Accessibility

### NFR-016: Mobile Accessibility

The volunteer interface shall be usable on mobile screens.

### NFR-017: Keyboard Navigation

Core app flows shall be usable with keyboard navigation.

### NFR-018: Contrast

Text and alert statuses shall have readable contrast.

### NFR-019: Screen Reader Labels

Buttons, alerts, and form fields shall have meaningful labels.

### NFR-020: Multilingual Readability

Translated instructions shall be short, clear, and easy to read.

---

## 4.5 Usability

### NFR-021: Volunteer Simplicity

A volunteer should be able to complete core actions within 2–3 taps.

### NFR-022: Low Cognitive Load

Critical instructions shall be concise and action-oriented.

### NFR-023: Clear Priority

Critical alerts shall be visually and functionally distinct from normal messages.

### NFR-024: Demo Clarity

The app shall clearly show where GenAI is being used.

---

## 4.6 Scalability

### NFR-025: Zone Scalability

The data model should support adding more zones, gates, routes, and amenities.

### NFR-026: User Scalability

The design should support multiple volunteers and organizers.

### NFR-027: Future Integration

The architecture should allow future integration with CCTV analytics, ticket scans, IoT bins, transport APIs, and live stadium feeds.

---

## 4.7 Maintainability

### NFR-028: Modular Design

The system should separate user interface, data handling, AI prompting, and business logic.

### NFR-029: Configurable Thresholds

Crowd thresholds and alert rules should be configurable.

### NFR-030: Clear Error Messages

Errors shall be understandable to non-technical users.

### NFR-031: Test Coverage

The project should include tests for important edge cases, especially upload validation, role access, and AI fallback behavior.

---

# 5. Constraints

## 5.1 Competition Constraints

1. The project must include working GenAI functionality.
2. The project should not be only a static or hard-coded demo.
3. The project must be deployed and accessible through a working link.
4. The participant must submit a LinkedIn post explaining strategy, tools, prompts, and development approach.
5. Only a limited number of submission attempts are available, so the app must be tested thoroughly before final submission.
6. Evaluation may include code quality, security, efficiency, testing, accessibility, and problem-statement alignment.

## 5.2 Data Constraints

1. Real stadium operational data may not be available.
2. Synthetic data is acceptable for demo, but the app should allow uploaded evaluator data.
3. Uploaded data may be incomplete, malformed, inconsistent, or unrealistic.
4. Crowd density and routing recommendations are only as accurate as the available data.
5. The app should not claim real-time live integration unless actually implemented.

## 5.3 Technical Constraints

1. The app must rely on available free or personal API credits.
2. AI API failures, quota exhaustion, or rate limits must be handled gracefully.
3. Deployment platform should support backend AI calls securely.
4. API keys must not be exposed publicly.
5. The system should work on common browsers and mobile screens.

## 5.4 Safety Constraints

1. AI recommendations must not replace official emergency protocols.
2. Volunteers should not be instructed to handle dangerous situations alone.
3. Critical incidents must support human escalation.
4. Medical responses should be limited to routing, escalation, and first-response coordination, not diagnosis.
5. Security incidents should be escalated to authorized staff.

## 5.5 Scope Constraints

1. MVP should focus on one primary persona: volunteers.
2. The system should support one or two strong verticals deeply rather than many shallow features.
3. Real CCTV computer vision is out of scope for MVP.
4. Real ticketing system integration is out of scope for MVP.
5. Real transport provider integration is optional and can be simulated.

---

# 6. User Stories

## 6.1 Volunteer Stories

### US-001: Crowd Alert

As a volunteer, I want to receive alerts when my assigned gate becomes overcrowded so that I can redirect fans before the situation becomes unsafe.

Acceptance Criteria:

* Volunteer receives an alert when crowd density crosses a threshold.
* Alert includes recommended action.
* Alert includes reason.
* Alert can be acknowledged.

### US-002: Fan Direction

As a volunteer, I want to ask the AI where to send a fan so that I can provide accurate directions quickly.

Acceptance Criteria:

* Volunteer can ask a natural language question.
* AI response uses current stadium data.
* AI gives clear direction and reasoning.
* AI does not invent unknown locations.

### US-003: Multilingual Fan Help

As a volunteer, I want to translate instructions into the fan’s language so that I can help fans who do not speak my language.

Acceptance Criteria:

* Volunteer selects language.
* AI generates translated instruction.
* Translation matches situation tone.
* Volunteer can copy or show the message to fan.

### US-004: Accessibility Routing

As a volunteer, I want to find step-free routes for wheelchair users so that I can guide them safely.

Acceptance Criteria:

* Volunteer selects wheelchair/step-free need.
* System recommends accessible route.
* System avoids stairs or blocked routes.
* If no safe route exists, system recommends escalation.

### US-005: Incident Reporting

As a volunteer, I want to report incidents quickly so that the control room can respond.

Acceptance Criteria:

* Volunteer can select incident type.
* Volunteer can add location and description.
* Incident appears on organizer dashboard.
* AI summarizes incident.

### US-006: Emergency Help

As a volunteer, I want emergency guidance so that I know when to escalate and what to say to fans.

Acceptance Criteria:

* Volunteer can select emergency type.
* AI generates safe instruction.
* AI recommends escalation where appropriate.
* Critical alert is created.

---

## 6.2 Organizer Stories

### US-007: Stadium Overview

As an organizer, I want to see crowd density across zones so that I can identify bottlenecks.

Acceptance Criteria:

* Dashboard shows zones and density status.
* Critical zones are highlighted.
* Organizer can view zone details.
* Data updates when simulation/upload changes.

### US-008: AI Operational Brief

As an organizer, I want an AI-generated operational summary so that I can understand what needs attention quickly.

Acceptance Criteria:

* AI summarizes current risks.
* AI lists recommended actions.
* AI explains reasons.
* Summary updates when data changes.

### US-009: Broadcast Instructions

As an organizer, I want to send instructions to volunteers so that response is coordinated.

Acceptance Criteria:

* Organizer can choose target zone/group.
* System generates suggested message.
* Organizer can edit before sending.
* Volunteers receive alert.

### US-010: Upload Data

As an organizer, I want to upload crowd data so that I can test the system with different scenarios.

Acceptance Criteria:

* Organizer uploads CSV/JSON.
* System validates data.
* Errors are shown clearly.
* Valid data updates dashboard.

---

## 6.3 Venue Staff Stories

### US-011: Cleaning Priority

As venue staff, I want to see prioritized cleaning tasks so that I can handle the most urgent issues first.

Acceptance Criteria:

* Cleaning issues appear as tasks.
* Tasks have priority.
* AI explains priority.
* Staff can mark tasks resolved.

### US-012: Medical Assignment

As medical staff, I want to receive medical incident details so that I can respond quickly.

Acceptance Criteria:

* Medical incident appears with location.
* Severity is visible.
* AI summary is available.
* Status can be updated.

---

## 6.4 Evaluator Stories

### US-013: Demo Data

As an evaluator, I want the app to work immediately with demo data so that I can evaluate the core concept quickly.

Acceptance Criteria:

* App loads with sample stadium state.
* Main flows are usable without setup.
* GenAI features are visible.
* No broken links or dead buttons.

### US-014: Custom Data Test

As an evaluator, I want to upload my own test data so that I can verify the app is not fully hard-coded.

Acceptance Criteria:

* Upload is available.
* Data changes dashboard behavior.
* AI recommendations reflect uploaded data.
* Invalid uploads are handled safely.

---

# 7. Edge Cases

## 7.1 Data Edge Cases

1. Uploaded file has missing required columns.
2. Uploaded file has invalid JSON.
3. Uploaded file contains negative crowd count.
4. Crowd count exceeds zone capacity.
5. Zone exists in route data but not in zone list.
6. Gate is marked closed but route recommends it.
7. Route is marked accessible but includes stairs.
8. Multiple zones have the same name.
9. Empty upload file.
10. Extremely large upload file.
11. Crowd density is exactly on threshold boundary.
12. All gates are crowded.
13. All accessible routes are blocked.
14. No medical point exists near selected zone.
15. No volunteers assigned to a critical zone.

## 7.2 AI Edge Cases

1. AI API is unavailable.
2. AI API quota is exhausted.
3. AI returns incomplete response.
4. AI returns unsafe instruction.
5. AI invents a gate or route.
6. AI gives a recommendation that conflicts with structured data.
7. User asks irrelevant question.
8. User tries prompt injection.
9. User asks for medical diagnosis.
10. User asks for security-sensitive instructions.
11. AI translation is too long for emergency use.
12. AI response confidence is low.

## 7.3 User Edge Cases

1. Volunteer selects wrong zone.
2. Volunteer reports duplicate incident.
3. Volunteer loses internet during incident report.
4. Volunteer does not know fan language.
5. Volunteer enters vague fan query.
6. Organizer sends broadcast to wrong zone.
7. Staff marks incident resolved by mistake.
8. Multiple users update same incident.
9. User refreshes page during active alert.
10. User opens app on small mobile screen.

## 7.4 Stadium Operation Edge Cases

1. Sudden crowd surge after goal or match end.
2. Gate closes unexpectedly.
3. Emergency evacuation route becomes blocked.
4. Medical incident occurs in overcrowded zone.
5. Public announcement contradicts app data.
6. Transport exit becomes overcrowded.
7. Weather disruption changes crowd movement.
8. Cleaning issue creates slip hazard.
9. Lost child report lacks enough detail.
10. Fans ignore redirection instruction.

## 7.5 Multilingual Edge Cases

1. Fan speaks unsupported language.
2. Translation fails.
3. Language selected incorrectly.
4. Emergency phrase translated with wrong tone.
5. Fan request contains slang or mixed languages.
6. Volunteer needs simple phonetic pronunciation.
7. Text direction differs, such as Arabic right-to-left.
8. AI generates culturally inappropriate phrasing.

## 7.6 Accessibility Edge Cases

1. Wheelchair route is temporarily blocked.
2. Elevator is unavailable.
3. Fan needs both medical and accessibility support.
4. Hearing-impaired fan needs announcement summary.
5. Visually impaired fan needs landmark-based route.
6. Accessibility staff are unavailable.
7. Step-free route is much longer than normal route.
8. Crowd density makes accessible route unsafe.

---

# 8. Risks

## 8.1 Product Risks

### R-001: Scope Creep

Trying to support fans, organizers, volunteers, staff, transport, sustainability, accessibility, and navigation equally may make the app shallow.

Mitigation:
Focus MVP on volunteers with organizer dashboard support.

### R-002: Weak GenAI Relevance

If GenAI only translates text or acts as a generic chatbot, the solution may appear rule-based.

Mitigation:
Use GenAI for contextual reasoning, recommendation explanation, incident summarization, multilingual script generation, and operational briefing.

### R-003: Hard-Coded Demo Risk

The app may look hard-coded if all crowd states and answers are fixed.

Mitigation:
Support data upload and dynamic recommendations based on uploaded values.

### R-004: Poor Demo Flow

Evaluators may not understand the product quickly.

Mitigation:
Include guided demo scenarios: crowd surge, accessibility request, multilingual fan help, incident escalation.

---

## 8.2 Technical Risks

### R-005: AI API Failure

The AI provider may fail, timeout, or hit quota limits.

Mitigation:
Provide fallback templates and clear error messages.

### R-006: Prompt Injection

User input may try to override system behavior.

Mitigation:
Separate trusted stadium data from user text and enforce safety rules.

### R-007: API Key Exposure

Keys may accidentally be pushed to public repository.

Mitigation:
Use environment variables and backend-only AI calls.

### R-008: Poor Performance

AI responses may be slow.

Mitigation:
Cache common responses and use pre-approved emergency templates.

### R-009: Invalid Uploaded Data

Bad data can break the system.

Mitigation:
Validate schema before replacing active stadium data.

---

## 8.3 Safety Risks

### R-010: Unsafe AI Recommendation

AI may recommend an action that creates risk.

Mitigation:
Use rule-based safety guardrails for emergency and overcrowding cases.

### R-011: Over-Reliance on AI

Volunteers may follow AI blindly.

Mitigation:
Display “AI-assisted recommendation — follow official staff instructions” and include escalation rules.

### R-012: Incorrect Accessibility Guidance

Wrong route guidance can harm accessibility users.

Mitigation:
Only recommend accessibility routes from verified route data.

### R-013: Panic-Inducing Messages

Bad wording may create crowd panic.

Mitigation:
Use calm, short, pre-approved language for crowd instructions.

---

## 8.4 Competition Risks

### R-014: Low Testing Score

Missing edge-case tests may reduce evaluation score.

Mitigation:
Test upload validation, AI fallback, role access, crowd threshold boundaries, and multilingual failure cases.

### R-015: Accessibility Score Loss

Ignoring accessible UI can reduce score.

Mitigation:
Use readable contrast, keyboard navigation, mobile-friendly design, labels, and simple language.

### R-016: Problem Misalignment

A generic stadium chatbot may not satisfy the challenge.

Mitigation:
Tie every feature to tournament operations, crowd management, volunteer support, multilingual assistance, and real-time decision support.

---

# 9. MVP Scope

## Must Have

1. Volunteer mobile interface.
2. Organizer dashboard.
3. Synthetic stadium data.
4. Crowd density by zone/gate.
5. Crowd threshold alerts.
6. GenAI volunteer assistant.
7. AI-generated crowd recommendations with reasoning.
8. Multilingual fan-facing instructions.
9. Accessibility route support.
10. Incident reporting.
11. AI incident summarization.
12. CSV/JSON upload for evaluator data.
13. AI fallback/error handling.
14. Role-based views.
15. Clear demo scenarios.

## Should Have

1. Voice input for fan questions.
2. Text-to-speech for translated messages.
3. Alert acknowledgement logs.
4. AI operational briefing.
5. Cleaning/sustainability task prioritization.
6. Transport exit recommendations.
7. Duplicate incident detection.
8. Prompt history/demo panel.

## Could Have

1. Live map visualization.
2. Real public transport API integration.
3. IoT bin simulation.
4. Announcement captioning.
5. Volunteer performance analytics.
6. Offline mode.
7. QR-based volunteer onboarding.

## Won’t Have in MVP

1. Real CCTV integration.
2. Real ticket scanning integration.
3. Real FIFA stadium backend integration.
4. Actual emergency dispatch integration.
5. Full production-grade identity system.
6. Real-time multi-stadium operations.

---

# 10. Demo Scenarios

## Scenario 1: Gate Crowd Surge

1. Organizer triggers crowd increase at Gate C.
2. Gate C reaches critical density.
3. Volunteer assigned near Gate C receives alert.
4. AI recommends redirecting fans to Gate D.
5. AI explains why Gate D is safer.
6. Volunteer generates Spanish fan-facing instruction.

## Scenario 2: Wheelchair Fan Needs Route

1. Volunteer selects accessibility help.
2. Fan needs wheelchair route to Section 210.
3. System checks available routes.
4. AI recommends step-free route.
5. If route is blocked, AI recommends escalation.

## Scenario 3: Medical Incident

1. Volunteer reports medical issue in Zone B.
2. AI summarizes incident.
3. System marks severity high.
4. Organizer assigns medical staff.
5. Volunteer receives safe fan-facing instruction.

## Scenario 4: Evaluator Uploads Data

1. Evaluator uploads custom CSV/JSON.
2. System validates file.
3. Dashboard updates crowd state.
4. AI recommendations change based on uploaded data.
5. Invalid data shows clear error.

## Scenario 5: Multilingual Lost Fan

1. Fan asks question in French.
2. Volunteer enters or speaks question.
3. AI translates and understands intent.
4. System identifies destination.
5. AI generates calm French response with route guidance.

---

# 11. Success Metrics

## Product Metrics

1. Volunteer can resolve common fan query in under 30 seconds.
2. Volunteer can report incident in under 20 seconds.
3. Organizer can identify critical zone within 5 seconds.
4. AI recommendation is generated for every valid crowd alert.
5. Uploaded valid data successfully updates dashboard.
6. Invalid data is rejected with clear error.

## Competition Metrics

1. GenAI is clearly visible and central to the product.
2. Demo is not static or hard-coded.
3. Product solves a specific real-world stadium operations problem.
4. Edge cases are handled.
5. Accessibility is considered.
6. Security basics are followed.
7. LinkedIn post clearly explains tools, prompts, decisions, and learning.

---

# 12. Recommended Final Positioning

StadiumOps Volunteer Copilot is an AI-powered decision-support assistant for stadium volunteers during FIFA World Cup 2026. It transforms live or uploaded operational data into clear, multilingual, context-aware instructions that help volunteers manage crowds, guide fans, support accessibility needs, and escalate incidents safely.

Unlike a simple stadium chatbot, the system reasons over crowd density, gate status, route safety, accessibility needs, and incident context before generating recommendations. This makes it useful for real tournament operations, not just general fan information.

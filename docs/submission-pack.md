# Submission Pack

This file gives you ready-to-use content for the assignment report and Figma file.

## 1. Cover + Problem Statement

### Title
IT Prototyping of Approval & Authorization Systems using Design Thinking

### Project Name
Privacy-First Expense Approval and Authorization System

### Objective
Design and prototype a secure expense approval system that uses role-based access control, approval logic, exception handling, and a federated privacy flow so that business decisions can be made without centralizing sensitive raw data.

### One-Paragraph Problem Statement
Organizations often struggle to balance approval speed, access control, privacy, and auditability. In expense workflows, employees need a simple way to submit requests, managers must approve only authorized items, and admins need oversight for exceptions and suspicious activity. This prototype solves that problem by combining RBAC, secure login and session handling, approval rules, audit logs, and a federated learning concept that shares only processed parameters instead of raw expense data.

## 2. Design Thinking

### Persona
Name: Ananya Rao

Role: Sales Executive

Goals:
- Submit expense claims quickly
- Track request status clearly
- Protect personal and financial information

Pain Points:
- Delayed approvals
- Unclear rejection reasons
- Fear that sensitive expense data is overexposed

### Journey Map
1. User opens login page and signs in with email/password
2. System authenticates credentials and creates a secure session
3. User lands on a role-based dashboard
4. User submits an expense request with amount, purpose, category, and department
5. System validates required data and checks policy rules
6. Manager reviews the request
7. If amount is high or policy risk is high, request escalates to admin
8. User receives approval, rejection, or correction notification

### Privacy Goals
- Raw expense records should not be unnecessarily shared
- Sensitive actions must be logged
- Unauthorized access should be blocked before business actions are performed

### Security Goals
- Only authenticated users can enter protected screens
- Only authorized roles can perform high-impact actions
- Repeated failed logins should trigger lock and admin visibility

## 3. Low-Fidelity Wireframes

### Login Screen
Elements:
- Email input
- Password input
- Sign In button
- Error alert area
- Account lock message area

Annotation:
This screen begins the secure flow. Invalid credentials trigger a retry message, while repeated failures lead to account lock and admin monitoring.

### User Dashboard
Elements:
- Welcome banner
- Submit New Expense button
- My Requests table
- Status badges
- Request detail panel

Annotation:
The user only sees their own requests. This demonstrates least-privilege access.

### Expense Submission Form
Elements:
- Amount field
- Category dropdown
- Purpose text area
- Department dropdown
- Receipt upload placeholder
- Submit button
- Inline validation messages

Annotation:
Required fields are enforced before submission. Missing data returns correction feedback instead of creating a broken approval request.

### Manager Approval Dashboard
Elements:
- Assigned Requests list
- Budget threshold indicator
- Approve button
- Reject button
- Comment field
- Escalation label

Annotation:
Managers can review only assigned requests. Requests above the threshold are marked for escalation instead of standard approval.

### Admin Monitoring Dashboard
Elements:
- High-risk requests table
- Locked accounts panel
- Override request action
- Audit log viewer
- Federated insights summary

Annotation:
Admins can monitor suspicious activity, unlock accounts, and override escalated requests. This is the highest-privilege area of the system.

## 4. Approval Logic Notes

### Core Decision Rules
- If required fields are missing, block submission and return correction message
- If amount is less than or equal to 5000, send to manager review
- If amount is greater than 5000, escalate to admin
- If manager rejects, mark request as rejected and notify user
- If repeated login failures reach the threshold, lock account temporarily

### Request States
- Draft
- Submitted
- Pending Manager Review
- Escalated to Admin
- Approved
- Rejected
- Returned for Correction
- Locked

## 5. Authorization Flow Content

Main flow:
`Login -> Authentication -> Session Creation -> Role Check -> Dashboard Access`

Action-level checks:
- User submits request only after authentication
- Manager approves only if request is assigned to them
- Admin override works only for admin role
- Audit log access is restricted to admin

## 6. Federated Learning Explanation

### Simple Explanation
The system does not collect all raw expense data into one central database for model training. Instead, each device or connected source processes its own data locally. The local system extracts useful patterns such as spending averages or unusual claim frequency. Only these processed insights or model parameters are sent to a central server, which combines updates from many sources and returns an improved model.

### Google API Key Integration Example
- External data arrives through a backend-managed Google API integration
- Data format is JSON
- The system parses the JSON locally at the source side
- The local processor extracts features like average expense amount, category distribution, or risk indicators
- Only summarized outputs or model parameters are shared with the central aggregator
- Raw records and API keys are never exposed to the public client

### Privacy Notes
- API keys stay in secure backend configuration
- Raw data stays local
- Central aggregation receives model updates, not original records

## 7. Suggested Speaking Points

- Design Thinking was used to align the system with user pain points such as delay, lack of transparency, and privacy concerns.
- RBAC protects the system by limiting what each role can do.
- Approval logic is not random because every decision depends on thresholds, role checks, and prior workflow steps.
- Exception handling improves system reliability and prevents silent failure.
- Federated learning supports privacy because it avoids centralizing raw sensitive data.

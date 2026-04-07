# Diagrams

You can paste these Mermaid diagrams into tools that support Mermaid, or redraw them in Figma as clean low-fidelity diagrams.

## Login and Authorization Flow

```mermaid
flowchart LR
    A["User Opens Login"] --> B["Enter Email and Password"]
    B --> C["Authentication Service Validates Credentials"]
    C -->|"Valid"| D["Create Session Token"]
    C -->|"Invalid"| E["Show Error and Increment Attempt Counter"]
    E --> F["Retry Login"]
    E --> G["Lock Account After Max Attempts"]
    D --> H["Role Check"]
    H -->|"User"| I["User Dashboard"]
    H -->|"Manager"| J["Manager Dashboard"]
    H -->|"Admin"| K["Admin Dashboard"]
```

## Approval Workflow

```mermaid
flowchart LR
    A["Submit Expense Request"] --> B["Validate Required Fields"]
    B -->|"Missing Data"| C["Return for Correction"]
    B -->|"Valid Data"| D["Check Amount and Policy Risk"]
    D -->|"Amount <= 5000"| E["Pending Manager Review"]
    D -->|"Amount > 5000 or High Risk"| F["Escalated to Admin"]
    E --> G["Manager Approves or Rejects"]
    G -->|"Approve"| H["Approved"]
    G -->|"Reject"| I["Rejected"]
    F --> J["Admin Reviews Override Decision"]
    J --> K["Approved or Additional Investigation"]
```

## Exception Handling Flow

```mermaid
flowchart LR
    A["User Action"] --> B["System Validation"]
    B -->|"Unauthorized Access"| C["Deny Action and Log Event"]
    B -->|"Invalid Login"| D["Show Error Message"]
    D --> E["Increment Failed Attempts"]
    E -->|"Threshold Reached"| F["Temporarily Lock Account"]
    B -->|"Missing Data"| G["Inline Validation Message"]
    B -->|"Approval Rejected"| H["Notify User with Reason"]
```

## System Architecture

```mermaid
flowchart LR
    A["Client"] --> B["Auth Service"]
    A --> C["Approval Engine"]
    C --> D["Expense Request Store"]
    C --> E["Audit Log Service"]
    A --> F["API Integration Layer"]
    F --> G["Local Privacy Processor"]
    G --> H["Federated Aggregation Server"]
    H --> I["Updated Risk Model"]
    I --> G
```

## Federated Learning Diagram

```mermaid
flowchart LR
    A["User Device"] --> B["Local Model Training"]
    B --> C["Share Parameters"]
    C --> D["Central Aggregation"]
    D --> E["Updated Model"]
```

## Multi-Source Federated View

```mermaid
flowchart LR
    A["Employee Device"] --> D["Local Feature Extraction"]
    B["Department System"] --> D
    C["Google API JSON Data"] --> D
    D --> E["Share Parameters and Risk Scores"]
    E --> F["Central Aggregation Server"]
    F --> G["Updated Global Model"]
    G --> H["Return Improved Model to Local Sources"]
```

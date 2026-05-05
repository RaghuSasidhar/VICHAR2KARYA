# Graph Report - C:/Users/mamil/Downloads/VICHAR2KARYA-main/VICHAR2KARYA-main  (2026-05-05)

## Corpus Check
- 14 files · ~9,918 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 27 nodes · 42 edges · 4 communities detected
- Extraction: 74% EXTRACTED · 26% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Core & Layout|Core & Layout]]
- [[_COMMUNITY_Pipeline Pages|Pipeline Pages]]
- [[_COMMUNITY_State Management|State Management]]
- [[_COMMUNITY_Records & Tools|Records & Tools]]

## God Nodes (most connected - your core abstractions)
1. `useCaseStore (Zustand)` - 14 edges
2. `App (Router)` - 10 edges
3. `VerifyPage` - 7 edges
4. `UploadPage` - 5 edges
5. `ExtractPage` - 5 edges
6. `PlanPage` - 5 edges
7. `DashboardPage` - 4 edges
8. `CaseRegistryPage` - 3 edges

## Surprising Connections (you probably didn't know these)
- `main.jsx (Entry)` --renders--> `App (Router)`  [EXTRACTED]
  src/main.jsx → src/App.jsx
- `App (Router)` --wraps_route--> `AppShell`  [EXTRACTED]
  src/App.jsx → src/components/layout/AppShell.jsx
- `App (Router)` --routes_to--> `UploadPage`  [EXTRACTED]
  src/App.jsx → src/pages/UploadPage.jsx
- `App (Router)` --routes_to--> `ExtractPage`  [EXTRACTED]
  src/App.jsx → src/pages/ExtractPage.jsx
- `App (Router)` --routes_to--> `PlanPage`  [EXTRACTED]
  src/App.jsx → src/pages/PlanPage.jsx
- `App (Router)` --routes_to--> `VerifyPage`  [EXTRACTED]
  src/App.jsx → src/pages/VerifyPage.jsx

## Communities

### Community 0 - "Core & Layout"
Cohesion: 0.25
Nodes (4): approveRecord(), startVerificationTimer(), Audit Trail & Approval Lock, useCaseStore (Zustand)

### Community 1 - "Pipeline Pages"
Cohesion: 0.25
Nodes (9): App (Router), AppShell, LimitationCalculatorPage, Compliance Tracking, Limitation Period Calculation, DashboardPage, main.jsx (Entry), CaseRegistryPage (+1 more)

### Community 2 - "State Management"
Cohesion: 0.43
Nodes (7): Judgment Processing Pipeline, ExtractPage, mockCases (seed data), mockPdfText (PDF mock), PlanPage, UploadPage, VerifyPage

### Community 3 - "Records & Tools"
Cohesion: 1.0
Nodes (2): Record Export (CSV/JSON/TXT), ExportRecordsPage

## Knowledge Gaps
- **4 isolated node(s):** `main.jsx (Entry)`, `Sidebar`, `mockCases (seed data)`, `mockPdfText (PDF mock)`
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Records & Tools`** (2 nodes): `Record Export (CSV/JSON/TXT)`, `ExportRecordsPage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useCaseStore (Zustand)` connect `Core & Layout` to `Pipeline Pages`, `State Management`, `Records & Tools`?**
  _High betweenness centrality (0.528) - this node is a cross-community bridge._
- **Why does `App (Router)` connect `Pipeline Pages` to `State Management`, `Records & Tools`?**
  _High betweenness centrality (0.413) - this node is a cross-community bridge._
- **Why does `VerifyPage` connect `State Management` to `Core & Layout`, `Pipeline Pages`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `VerifyPage` (e.g. with `Judgment Processing Pipeline` and `Audit Trail & Approval Lock`) actually correct?**
  _`VerifyPage` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `main.jsx (Entry)`, `Sidebar`, `mockCases (seed data)` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._
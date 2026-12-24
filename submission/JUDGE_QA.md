# Questions from judges

## 1. How is this different from normal confirmation?

Our baseline remembers a yes. VowRivet binds that decision to the reviewed terms and checks them again at execution, so even a below-budget substitution needs new approval.

## 2. What prevents an LLM from overriding authorization?

The planner proposes structured input and has no approval action. The trusted handler retrieves session authority independently, and the supplier transaction checks the current terms before writing.

## 3. Can a malicious website bypass it?

Yes, compromised host code can tamper with local controls, and a dishonest remote supplier can ignore conditions. A production supplier would need independent identity checks, authoritative policy and conditional writes on infrastructure it controls.

## 4. How do you prevent duplicate transactions?

The local transaction records approval use, an idempotency key and the order together. After a lost response, the user checks the original key without repeating the write. Keep the tab open because session recovery across reloads remains unfinished.

## 5. What happens when model services fail?

The planner looks for a matching sanitized recording and labels replay with its original capture time. Replay is read-only. Without a match the user can explicitly choose the free MOCK demonstration.

## 6. How does it scale and what does it cost?

The free local demonstration makes no model calls. Provider charges depend on the selected service, and we have no production throughput or cost measurements. A multi-user deployment would need shared durable enforcement at the supplier.

## 7. Why would Cognizant adopt this?

A transaction-bound approval check could give teams a consistent way to test delegated purchases across different agents. The core and repeatable scenarios provide a way to evaluate that idea before committing to an integration.

## 8. What is the long-term open-source and commercial roadmap?

Keep the core, examples and failure cases open under Apache-2.0. Future work could include maintained supplier connectors and optional enterprise support after independent validation. No commercial offering or adoption is claimed.

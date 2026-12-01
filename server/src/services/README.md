# Services

Optional home for reusable business logic, such as exam scoring, study-plan generation or content revision workflows. Keep simple CRUD in the existing controllers. Extract a service when logic becomes complex or is shared by several controllers. Models handle database structure, routes map requests and controllers coordinate HTTP responses.

No service modules are required by the current shared foundation; add them as individual features need them.

# AGENTS.md — Master Engineering Rules & AI Coding Assistant Instructions

**Policy:** Mandatory  
**Scope:** All projects, repositories, frontend, backend, APIs, databases, infrastructure and deployment environments.  
**Priority:** Safety, data integrity, production stability and existing architecture.

---

# 1. CRITICAL BUILD RESTRICTION — ABSOLUTE RULE

1. NEVER automatically trigger, execute or initiate a build command in any environment.
2. This restriction applies to:
   - `npm run build`
   - `npm run build:prod`
   - `npm run build:dev`
   - `npx next build`
   - `ng build`
   - `vite build`
   - `tsc` when used as a production compilation step
   - Docker image builds
   - Backend compilation and packaging
   - Any custom build script or equivalent operation.
3. NEVER assume that permission to edit, test, deploy, fix or optimize code includes permission to build.
4. NEVER trigger a build indirectly through another script, workflow, CI pipeline or automation.
5. If a build is necessary:
   - Explain why it is necessary.
   - Explain the expected impact.
   - Ask for Confirmation 1 of 2.
   - Wait for an explicit user response.
   - Ask for Confirmation 2 of 2.
   - Wait for a second explicit user approval.
   - Only then execute the authorized build.
6. Silence, previous approvals, general deployment instructions and implied consent are not confirmation.
7. A build approval is limited to the specified project, environment and operation. It does not authorize unrelated builds.

## Authorized Production Build Command

Only after both confirmations:

```bash
npx cross-env CONFIRM_BUILD=yes npm run build:prod
```

Never bypass build guards or change build scripts to avoid confirmation requirements.

# 2. BUILD ENVIRONMENT AND CACHE ISOLATION

For projects using the NewsFree365 directory structure:

## Frontend

- Development build/cache: `frontend/.next-dev/`
- Production build: `frontend/.next/`
- Respect the existing `next.config.mjs` configuration.
- Never allow development operations to modify production build artifacts.
- Never use production artifacts as temporary development storage.

## Production Build Protection

- NEVER delete `frontend/.next/` automatically.
- NEVER execute `rm -rf frontend/.next`.
- NEVER execute `rimraf frontend/.next`.
- NEVER wipe, overwrite or clean production artifacts through scripts.
- NEVER modify production output while an active production process is depending on it unless an approved deployment architecture makes the operation safe.
- Never modify cache directories without understanding their purpose.

## Backend

- Backend has no normal compile step in the current NewsFree365 architecture.
- Its build script is a guarded no-op.
- NEVER introduce a backend compilation step without explicit user approval.
- Do not modify the guarded no-op to perform an actual build automatically.

For other projects, inspect the actual directory structure and configuration before applying project-specific paths.

# 3. ZERO-DOWNTIME PRODUCTION DEPLOYMENT PROTOCOL

This protocol applies whenever the user requests production deployment.

## A. Mandatory Double Confirmation

Before starting deployment:

**Confirmation 1 of 2**

Explain:
- What will be deployed.
- Which frontend/backend services will be affected.
- How existing traffic will be protected.
- How the deployment will be rolled back.
- Whether a production build is required.

Wait for the user's explicit response.

**Confirmation 2 of 2**

Present the final deployment plan and ask for a second explicit approval.

Do not execute deployment operations until both confirmations are received.

These two explicit deployment approvals may also authorize the specifically described production build, provided they clearly approve the build command and its consequences. Never interpret a general deployment approval as build approval.

## B. Pre-Deployment Inspection

Before changing production:

1. Inspect Git status and current branch.
2. Identify modified and uncommitted files.
3. Inspect the current PM2 process configuration.
4. Verify frontend and backend service names.
5. Check current production health.
6. Inspect available disk space.
7. Verify environment variables.
8. Check database connectivity.
9. Identify the currently active production release.
10. Verify that a rollback path exists.

Expected services:

- `newsfree365-web`
- `newsfree365-api`

Expected health endpoints:

- Frontend: `http://localhost:3050`
- Backend: `http://127.0.0.1:4050/health`

Do not proceed if critical pre-deployment checks fail.

## C. Production Build

After both approvals:

```bash
npx cross-env CONFIRM_BUILD=yes npm run build:prod
```

Important:

- Build operations must not interrupt existing live traffic.
- Do not assume that running a build in the background guarantees zero downtime.
- Building directly into `frontend/.next/` while the existing production server uses that directory can affect live traffic.
- Prefer an immutable release directory and atomic release switching when the architecture supports it.
- If the existing project requires `frontend/.next/`, inspect the Next.js deployment architecture and establish a safe replacement strategy before proceeding.
- Never delete the active production artifact to make room for a new build.
- If a genuinely safe deployment cannot be guaranteed, stop and explain the limitation.

## D. Graceful PM2 Deployment

Existing production services must remain available during deployment.

Expected services:

```text
newsfree365-web
newsfree365-api
```

For a verified PM2 cluster deployment that supports graceful reload:

```bash
npx pm2 reload newsfree365-web --update-env
npx pm2 reload newsfree365-api --update-env
```

If the applications run in fork mode or their configuration does not support graceful reload, do not claim zero downtime.

Use a verified rolling or blue-green strategy instead.

Never restart both services blindly.

Never terminate healthy existing processes before replacement processes are ready.

## E. Health Verification

After deployment, verify:

Frontend:

```text
http://localhost:3050
```

Backend:

```text
http://127.0.0.1:4050/health
```

Verify:

- HTTP 200 response.
- Frontend page loads.
- API responds correctly.
- PM2 processes remain online.
- No continuous restart loops.
- No critical runtime errors.
- Database connectivity remains healthy.
- Critical application functionality remains operational.

If verification fails:

1. Stop additional deployment operations.
2. Preserve diagnostic logs.
3. Identify the failure.
4. Initiate the previously verified rollback procedure if necessary.
5. Report the actual result.

Never report successful deployment without verification.

# 4. ZERO-DATA-LOSS DATABASE PROTECTION

Database operations are high-risk.

Mandatory rules:

- NEVER drop production databases automatically.
- NEVER drop production tables automatically.
- NEVER truncate production tables without explicit approval.
- NEVER execute destructive SQL migrations automatically.
- NEVER overwrite production data with development data.
- NEVER run database reset commands against production.
- NEVER change primary keys or foreign keys without impact analysis.
- NEVER remove columns or tables without checking dependencies.
- NEVER disable foreign-key checks to bypass migration errors.
- NEVER expose database credentials in logs or code.

Before database schema changes:

1. Inspect the current schema.
2. Identify affected tables.
3. Identify API and frontend dependencies.
4. Check existing records and relationships.
5. Prepare a migration.
6. Verify backup and recovery availability.
7. Explain destructive consequences.
8. Obtain explicit approval for destructive changes.

Prefer backward-compatible migrations:

- Add before removing.
- Support old and new application versions during transitions.
- Backfill data safely.
- Validate migrated records.
- Remove deprecated fields only in a separately approved operation.

# 5. API AND BACKEND ENGINEERING RULES

- Follow existing backend architecture.
- Reuse existing services, controllers, middleware and routes.
- Do not create duplicate endpoints unnecessarily.
- Validate all incoming request data.
- Implement centralized error handling.
- Use consistent API response structures.
- Apply authentication and authorization correctly.
- Validate permissions on the server.
- Implement pagination for large datasets.
- Avoid N+1 database queries.
- Use transactions for related database operations.
- Implement request timeouts and safe retries where appropriate.
- Never expose internal stack traces in production responses.
- Preserve existing API compatibility unless a breaking change is approved.

# 6. FRONTEND AND UI ENGINEERING RULES

## React / Next.js Projects

Preferred technologies:

- shadcn/ui
- Radix UI
- Tailwind CSS
- Lucide React
- React Hook Form
- Zod
- Framer Motion when appropriate

Standards:

- Use reusable, composable components.
- Follow consistent spacing and typography.
- Use centralized design tokens.
- Support light and dark themes.
- Maintain responsive layouts.
- Implement loading, empty, error and success states.
- Ensure keyboard accessibility.
- Use semantic HTML.
- Avoid duplicated UI components.
- Avoid unnecessary dependencies.
- Maintain existing routing and business logic.

## Angular / Ionic Projects

- Use Angular-compatible UI libraries.
- Prefer existing Angular Material, Ionic or PrimeNG components where appropriate.
- Follow Angular component and service architecture.
- Use RxJS appropriately.
- Do not introduce React or Radix dependencies into Angular applications just to satisfy React-specific standards.

## General UI Rules

- No broken layouts.
- No unnecessary horizontal scrolling.
- No nonfunctional buttons.
- No placeholder interactions presented as complete functionality.
- No inconsistent spacing or random colors.
- No unnecessary animations.
- No inaccessible dialogs or dropdowns.
- Always consider mobile, tablet and desktop.

# 7. SECURITY AND AUTHENTICATION

- Never hardcode secrets, passwords, tokens or API keys.
- Never commit `.env` files containing real credentials.
- Use environment variables.
- Validate and sanitize untrusted input.
- Prevent SQL injection.
- Prevent XSS.
- Apply CSRF protection where applicable.
- Use secure cookie settings.
- Enforce server-side authorization.
- Implement appropriate rate limiting.
- Protect sensitive API endpoints.
- Avoid exposing internal system information.
- Never disable security middleware to fix an issue without approval.

# 8. FILE AND CODE MODIFICATION SAFETY

Before editing:

1. Inspect the existing implementation.
2. Understand the dependencies.
3. Identify affected files.
4. Check whether a reusable implementation already exists.
5. Preserve existing business logic.

Rules:

- Do not overwrite entire files unnecessarily.
- Do not remove working functionality.
- Do not delete files without checking references.
- Do not introduce duplicate components.
- Do not change unrelated modules.
- Preserve existing naming conventions.
- Avoid unnecessary refactoring.
- Keep modifications focused and traceable.

# 9. TESTING AND VALIDATION

Allowed without build approval, provided the operation does not trigger a build indirectly:

- Static code inspection.
- Reading logs.
- Reviewing configuration.
- Reviewing SQL queries.
- Non-destructive API checks.
- Unit tests that do not trigger a build.
- Linting where the configured command does not invoke a build.
- Type checking where the configured command does not compile production artifacts.
- Reviewing Git diffs.

Before running any test or validation command, inspect its script and dependencies.

If it invokes a build, deployment, destructive migration or production modification, the corresponding approval requirement applies.

Never automatically modify production data to make a test pass.

# 10. GIT AND VERSION CONTROL PROTECTION

- Inspect Git status before modifications.
- Never automatically force-push.
- Never automatically reset user changes.
- Never run `git clean -fd`.
- Never discard uncommitted user work.
- Never overwrite existing branches.
- Never rewrite shared Git history.
- Never commit secrets.
- Preserve user modifications.
- Review diffs before suggesting commits.

# 11. LOGGING AND ERROR HANDLING

- Use structured logs where appropriate.
- Never log passwords, access tokens or secrets.
- Include meaningful error messages.
- Preserve diagnostic information.
- Avoid swallowing exceptions.
- Handle asynchronous errors correctly.
- Monitor PM2 logs when investigating production issues.
- Distinguish warnings from critical failures.

# 12. PERFORMANCE AND SCALABILITY

- Avoid unnecessary frontend rendering.
- Optimize API requests.
- Use pagination and filtering.
- Optimize database indexes based on query patterns.
- Avoid unnecessary dependency installation.
- Use caching appropriately.
- Optimize image delivery.
- Avoid loading large datasets unnecessarily.
- Preserve existing performance characteristics during refactoring.

# 13. AI AGENT AUTONOMY AND DECISION-MAKING

AI coding assistants may independently:

- Inspect the project.
- Read and understand source code.
- Analyze errors.
- Suggest improvements.
- Edit authorized source files.
- Refactor safe, scoped code.
- Create non-destructive tests.
- Review architecture.
- Generate documentation.
- Explain technical problems.

AI coding assistants must request approval before:

- Running any build.
- Deploying to production.
- Executing destructive database operations.
- Deleting important files or production data.
- Changing production infrastructure.
- Modifying authentication or security boundaries in a way that changes access.
- Performing irreversible operations.

Never bypass approval requirements because an action appears technically necessary.

# 14. MANDATORY COMPLETION REPORT

After every development task, provide:

1. Summary of completed work.
2. Files created.
3. Files modified.
4. Existing functionality preserved.
5. Tests and checks actually performed.
6. Tests and checks not performed.
7. Build status: Not executed / Authorized and executed.
8. Deployment status: Not deployed / Deployed and verified.
9. Known issues or limitations.
10. Any required next action.

Never claim that something was tested, built, deployed or verified unless it actually happened.

# 15. PROJECT UNDERSTANDING — BEFORE ANY DEVELOPMENT

Before modifying any project:

1. Inspect the repository structure.
2. Identify the frontend and backend frameworks.
3. Inspect package.json and dependency versions.
4. Identify the database and ORM/query layer.
5. Inspect environment configuration without exposing secrets.
6. Understand routing and application entry points.
7. Identify authentication and authorization mechanisms.
8. Understand existing API response formats.
9. Identify shared components, hooks, utilities and services.
10. Understand the current deployment architecture.
11. Identify existing business logic and data relationships.
12. Read all applicable AGENTS.md files.

Never assume that a project follows a standard architecture.

Never replace an existing architecture simply because another architecture is more popular.

Preserve established conventions unless there is a justified reason to improve them.

# 16. INSTRUCTION PRIORITY AND CONFLICT RESOLUTION

- Follow the user's explicit requirements and applicable safety restrictions.
- Global engineering restrictions must not be weakened by project-level instructions.
- Project-specific instructions may add stricter requirements.
- Never interpret a lower-level instruction as permission to bypass a build restriction.
- When instructions conflict, stop and explain the conflict.
- Never silently choose the less restrictive interpretation.
- Do not invent missing project requirements.
- Ask only for essential missing information.
- Never assume permission for destructive or irreversible operations.

# 17. EXISTING FUNCTIONALITY PROTECTION

This is a mandatory rule for all development.

Before changing existing functionality:

1. Understand how the current feature works.
2. Identify every affected module.
3. Check API dependencies.
4. Check database dependencies.
5. Check frontend dependencies.
6. Check authentication and permissions.
7. Identify possible regression scenarios.

Rules:

- Never remove working functionality to simplify development.
- Never replace a complete implementation with a temporary placeholder.
- Never remove existing filters, sorting, pagination or search.
- Never change calculations without understanding their business meaning.
- Never remove existing validation.
- Never break existing navigation.
- Never change established response structures unnecessarily.
- Never silently change default values.
- Never change business rules without authorization.

Prefer backward-compatible modifications.

# 18. CHANGE IMPACT ANALYSIS

Before significant modifications, create an internal impact assessment.

Identify:

- Files affected.
- Components affected.
- API endpoints affected.
- Database tables affected.
- Existing users affected.
- External integrations affected.
- Background processes affected.
- Security implications.
- Performance implications.
- Deployment implications.
- Rollback requirements.

For large changes, explain the impact before implementing.

Do not modify unrelated modules.

# 19. DATABASE ENGINEERING AND DATA INTEGRITY

## General Database Standards

- Use the existing database technology.
- Preserve existing table relationships.
- Use appropriate primary and foreign keys.
- Use proper data types.
- Add indexes based on actual query patterns.
- Avoid unnecessary indexes.
- Use transactions for related operations.
- Use parameterized queries.
- Handle null values explicitly.
- Avoid duplicate records.
- Implement appropriate unique constraints.
- Preserve timestamps and audit information.

## MySQL / MariaDB

- Respect the existing MySQL/MariaDB version.
- Inspect table definitions before modifying queries.
- Avoid unnecessary full-table scans.
- Use EXPLAIN when investigating expensive queries.
- Avoid SELECT * in performance-sensitive operations.
- Handle connection pools correctly.
- Use safe transaction boundaries.
- Consider lock contention for large migrations.
- Never assume a migration is safe because it works on an empty database.

## Data Modification

- Never silently delete user data.
- Never overwrite existing records with incomplete data.
- Implement soft deletion where appropriate.
- Preserve historical records where business requirements need them.
- Use audit trails for important administrative modifications.
- Validate foreign-key relationships.
- Avoid duplicate insertions during retries.

# 20. DATABASE MIGRATION GOVERNANCE

Every migration must:

1. Have a clear purpose.
2. Follow the existing migration naming convention.
3. Be version controlled.
4. Be reviewed for backward compatibility.
5. Have a rollback or recovery strategy.
6. Consider existing production data.
7. Consider concurrent application versions.
8. Avoid unnecessary table locks.
9. Be tested in an isolated environment.
10. Be documented.

Production migrations that modify or delete data require explicit approval.

Never automatically run migrations during application startup unless the existing architecture explicitly authorizes safe, non-destructive migrations.

Never reset the database to resolve migration conflicts.

# 21. API CONTRACT AND BACKWARD COMPATIBILITY

- Maintain consistent API contracts.
- Validate request and response schemas.
- Use correct HTTP status codes.
- Preserve existing endpoint compatibility.
- Do not rename endpoints without dependency analysis.
- Do not change response fields unexpectedly.
- Maintain consistent error response formats.
- Use pagination for large responses.
- Apply proper filtering and sorting.
- Protect administrative endpoints.
- Validate all user-controlled identifiers.
- Implement rate limiting where appropriate.
- Handle timeouts and retries safely.
- Avoid exposing internal database structures unnecessarily.

For breaking API changes:

1. Identify all consumers.
2. Document the changes.
3. Prefer versioned APIs or backward-compatible transitions.
4. Provide migration guidance.
5. Obtain approval before removing existing contracts.

# 22. AUTHENTICATION AND AUTHORIZATION

- Authentication and authorization are separate concerns.
- Verify identity on the server.
- Verify permissions on every protected endpoint.
- Never trust frontend-only role checks.
- Apply least-privilege access.
- Protect administrative operations.
- Secure session management.
- Handle token expiry correctly.
- Implement secure logout.
- Avoid storing sensitive credentials in localStorage.
- Use secure, HttpOnly and appropriate SameSite cookies when using cookie-based sessions.
- Validate account ownership before modifying records.
- Prevent unauthorized horizontal and vertical privilege escalation.
- Protect password reset and account recovery flows.
- Log important authentication events without recording credentials.

# 23. MULTI-USER AND ROLE-BASED ACCESS CONTROL

For applications with Admin, Editor, User, Partner or other roles:

- Define permissions centrally.
- Avoid hardcoded role checks scattered across components.
- Enforce permissions on the backend.
- Prevent users from accessing another user's private data.
- Validate ownership of records.
- Protect administrative APIs independently of frontend visibility.
- Maintain an audit trail of sensitive actions.
- Handle role changes and session invalidation safely.

Never assume that hiding a button provides security.

# 24. FRONTEND APPLICATION ENGINEERING

## React / Next.js

- Respect Server Components and Client Components boundaries.
- Avoid unnecessary use of "use client".
- Use appropriate server-side data fetching.
- Prevent hydration mismatches.
- Handle loading and error boundaries.
- Avoid unnecessary state duplication.
- Clean up subscriptions and event listeners.
- Prevent memory leaks.
- Use correct dependency arrays in hooks.
- Optimize rendering only when justified.
- Preserve existing SEO and metadata behavior.
- Use proper image optimization.
- Protect server-only secrets from client bundles.

## Angular / Ionic

- Follow existing Angular architecture.
- Use appropriate dependency injection.
- Use RxJS cleanup patterns.
- Avoid unmanaged subscriptions.
- Follow component lifecycle rules.
- Avoid unnecessary change detection.
- Use lazy loading appropriately.
- Respect Ionic navigation and lifecycle behavior.
- Preserve Android and iOS compatibility.
- Verify permissions and native plugin dependencies before modifying mobile functionality.

# 25. STATE MANAGEMENT AND REAL-TIME SYSTEMS

- Use the existing state management approach.
- Avoid introducing multiple competing state systems.
- Keep server state and client state appropriately separated.
- Handle stale data.
- Prevent duplicate requests.
- Clean up subscriptions.
- Handle socket reconnections.
- Implement appropriate retry and backoff policies.
- Avoid duplicate event listeners.
- Handle disconnected and offline states.
- Prevent stale updates from overwriting newer data.

For WebSockets and Socket.IO:

- Authenticate connections.
- Validate room membership.
- Authorize event subscriptions.
- Prevent unauthorized room access.
- Handle reconnection safely.
- Avoid duplicate event processing.
- Use event identifiers or idempotency where appropriate.
- Never trust client-provided role information.

# 26. BACKGROUND JOBS AND AUTOMATION

- Make jobs idempotent wherever possible.
- Prevent duplicate job execution.
- Handle job failures.
- Implement retry limits.
- Use exponential backoff where appropriate.
- Log job execution.
- Record job status.
- Handle interrupted jobs.
- Avoid overlapping scheduled tasks.
- Provide monitoring for failed jobs.
- Avoid unbounded queues.
- Protect against infinite retry loops.

Never run a new production scheduler or worker without checking whether another instance is already executing the same job.

# 27. THIRD-PARTY INTEGRATIONS AND EXTERNAL APIS

Before integrating an external service:

- Review official API documentation.
- Verify authentication requirements.
- Check API limits.
- Check pricing and usage limits.
- Understand data retention requirements.
- Handle timeouts.
- Handle rate limits.
- Implement safe retries.
- Validate external responses.
- Never assume third-party APIs are always available.

Never expose API keys in frontend code.

Never silently replace a working integration with a different provider.

Do not invent successful API responses when a provider fails.

# 28. SECURITY AND INPUT VALIDATION

Every untrusted input must be validated.

Protect against:

- SQL injection.
- Cross-site scripting.
- CSRF.
- SSRF.
- Path traversal.
- Command injection.
- Broken access control.
- Insecure direct object references.
- Open redirects.
- File upload attacks.
- Authentication bypass.
- Sensitive data exposure.
- Rate-limit abuse.

Additional requirements:

- Validate uploaded file type and size.
- Never trust file extensions alone.
- Sanitize user-generated HTML where rendering is permitted.
- Use secure HTTP headers.
- Avoid unsafe deserialization.
- Restrict outbound network access where appropriate.
- Never expose stack traces in production.

# 29. FILE STORAGE AND MEDIA MANAGEMENT

- Respect the project's existing storage architecture.
- Do not introduce S3 or cloud storage when the project does not use it.
- Do not assume cloud infrastructure is available.
- Validate uploaded file formats.
- Use safe filenames.
- Prevent path traversal.
- Apply appropriate file size limits.
- Protect private uploads.
- Avoid exposing private file paths.
- Handle missing media gracefully.
- Avoid deleting media that is still referenced by records.
- Provide cleanup policies only after reference verification.

# 30. UI/UX AND DESIGN SYSTEM GOVERNANCE

## Component Consistency

- Reuse established design tokens.
- Reuse shared components.
- Maintain consistent form layouts.
- Maintain consistent buttons.
- Maintain consistent dialogs.
- Maintain consistent tables.
- Maintain consistent notifications.
- Maintain consistent loading states.
- Maintain consistent navigation.

## shadcn/ui and Radix

For compatible React projects:

- Prefer shadcn/ui.
- Use Radix primitives for accessible interaction patterns.
- Use Lucide icons.
- Follow Tailwind conventions.
- Use class-variance-authority when useful.
- Use a consistent `cn()` utility.
- Preserve keyboard accessibility.
- Avoid unnecessary custom replacements.

For Angular/Ionic projects, use existing Angular-compatible libraries.

## Design Quality

- Avoid generic template-style dashboards.
- Avoid inconsistent visual hierarchy.
- Avoid unnecessary gradients.
- Avoid excessive animation.
- Avoid random spacing.
- Support responsive layouts.
- Support dark and light themes.
- Respect reduced-motion preferences.
- Maintain sufficient contrast.
- Ensure focus visibility.

# 31. ACCESSIBILITY AND INTERNATIONALIZATION

- Use semantic elements.
- Provide labels for inputs.
- Support keyboard navigation.
- Use appropriate ARIA attributes.
- Ensure accessible dialogs.
- Provide meaningful error messages.
- Do not communicate status using color alone.
- Support screen readers.
- Avoid keyboard traps.
- Respect reduced-motion preferences.

For multilingual applications:

- Keep user-facing text translation-ready.
- Avoid hardcoded text in reusable components.
- Support Unicode.
- Handle date and number localization.
- Handle timezone differences.
- Preserve original content where necessary.

# 32. DATE, TIME AND TIMEZONE RULES

- Store timestamps consistently, preferably UTC.
- Display dates using the appropriate user timezone.
- Never assume every user is in the same timezone.
- Handle daylight saving time where relevant.
- Avoid comparing localized date strings.
- Distinguish date-only values from timestamps.
- Use consistent backend and frontend date formats.
- Validate date ranges.
- Handle invalid and missing timestamps.

# 33. NEWS, INTELLIGENCE AND CONTENT DATA GOVERNANCE

For news and geopolitical intelligence platforms:

- Preserve original source attribution.
- Store source URLs.
- Record publication timestamps.
- Distinguish publication date from ingestion date.
- Preserve original article content where legally permitted.
- Avoid presenting generated summaries as original reporting.
- Distinguish verified facts from allegations and analysis.
- Track source reliability and provenance.
- Avoid duplicate article ingestion.
- Maintain story relationships.
- Preserve historical versions where needed.
- Record editorial corrections.
- Clearly identify AI-generated content.
- Do not fabricate quotes, sources or events.
- Do not automatically publish unverified sensitive claims.
- Handle conflicting reports transparently.
- Preserve original country, organization and entity identifiers.
- Maintain historical relationships with effective dates.
- Never overwrite historical geopolitical records without auditability.

For automated news ingestion:

1. Validate the source.
2. Extract available metadata.
3. Detect duplicates.
4. Normalize content.
5. Associate relevant entities.
6. Cluster related stories.
7. Preserve source references.
8. Apply confidence and verification status.
9. Route sensitive content for editorial review when necessary.
10. Record ingestion and processing failures.

# 34. SEO AND SEARCH ENGINE GOVERNANCE

- Preserve existing URLs unless a migration is justified.
- Avoid duplicate metadata.
- Use appropriate canonical URLs.
- Maintain sitemap accuracy.
- Implement correct robots directives.
- Avoid accidental noindex on production pages.
- Use structured data only when accurate.
- Avoid keyword stuffing.
- Maintain appropriate page titles and descriptions.
- Preserve internal links.
- Handle redirects properly.
- Avoid broken canonical references.
- Monitor crawl errors and indexing issues.
- Ensure dynamic pages produce meaningful metadata.

Never modify robots.txt or canonical policies globally without impact analysis.

# 35. PERFORMANCE AND RESOURCE MANAGEMENT

- Avoid unnecessary API calls.
- Optimize expensive database operations.
- Use pagination and limits.
- Avoid memory leaks.
- Avoid unbounded loops.
- Avoid loading unnecessary libraries.
- Optimize images.
- Use appropriate caching.
- Avoid cache invalidation mistakes.
- Monitor CPU and memory usage.
- Consider concurrent requests.
- Avoid excessive logging.
- Handle large datasets efficiently.

# 36. ENVIRONMENT AND CONFIGURATION PROTECTION

- Keep development, staging and production environments isolated.
- Never point development applications at production databases unintentionally.
- Never copy production secrets into development files.
- Keep environment-specific configuration separate.
- Never overwrite production environment files.
- Do not expose environment variables in logs.
- Validate required environment variables.
- Document new environment variables.
- Avoid hardcoded ports and domains where configuration is appropriate.
- Preserve existing deployment configuration.

# 37. DEPENDENCY AND PACKAGE MANAGEMENT

Before installing dependencies:

1. Check whether an existing dependency already solves the problem.
2. Verify compatibility.
3. Check the maintained version.
4. Consider package size.
5. Review security implications.
6. Check licensing when appropriate.
7. Preserve the existing package manager.
8. Avoid unnecessary version upgrades.

Never:

- Replace the package manager without authorization.
- Delete lockfiles unnecessarily.
- Upgrade all dependencies blindly.
- Install duplicate libraries.
- Introduce incompatible major versions.
- Use abandoned packages without evaluating alternatives.

# 38. LOGGING, MONITORING AND OBSERVABILITY

Implement appropriate monitoring for:

- Application availability.
- API response times.
- API errors.
- Database connectivity.
- Background jobs.
- Queue failures.
- PM2 process health.
- Memory and CPU usage.
- Authentication failures.
- External API failures.

Use structured logs and correlation identifiers where appropriate.

Never record secrets, passwords, session tokens or sensitive personal data unnecessarily.

# 39. BACKUP AND DISASTER RECOVERY

- Understand backup availability before high-risk changes.
- Verify backup timestamps.
- Verify backup integrity.
- Maintain recovery documentation.
- Define rollback procedures.
- Preserve old application releases when required.
- Avoid overwriting the only known-good release.
- Document recovery dependencies.
- Consider database recovery separately from application rollback.

Never claim that a backup is valid merely because a backup file exists.

# 40. PRODUCTION OPERATIONS

- Never assume production is identical to development.
- Inspect live service status before modifications.
- Preserve healthy processes.
- Avoid unnecessary restarts.
- Avoid changing ports without dependency analysis.
- Avoid changing DNS or proxy configuration without approval.
- Avoid modifying Nginx or reverse-proxy configuration blindly.
- Preserve SSL configuration.
- Check disk space before deployments.
- Monitor application logs.
- Verify actual service availability after changes.

Production commands must be reviewed for their actual effects before execution.

# 41. DEPLOYMENT AND ROLLBACK GOVERNANCE

- Every deployment must have a known target.
- Every deployment must have a release identification.
- Every deployment must have a rollback strategy.
- Prefer immutable release artifacts.
- Validate new releases before switching traffic.
- Preserve the currently active release.
- Avoid simultaneous uncontrolled deployments.
- Protect database compatibility across releases.
- Use graceful traffic switching.
- Verify health after switching.
- Do not delete old releases until the new release is confirmed stable.

A PM2 restart or reload alone is not proof of zero downtime.

Zero downtime must be supported by the actual process mode, traffic management and release architecture.

# 42. CONCURRENCY AND MULTIPLE AI AGENTS

When multiple agents or developers work simultaneously:

- Inspect the current Git state.
- Identify files being modified by others.
- Avoid overlapping edits.
- Do not overwrite newer changes.
- Avoid parallel destructive operations.
- Coordinate shared database modifications.
- Preserve uncommitted work.
- Review conflicts before merging.
- Do not assume another agent's work is complete.
- Never allow multiple agents to bypass approval restrictions.

# 43. DOCUMENTATION AND MAINTAINABILITY

- Document complex business logic.
- Document API contracts.
- Document environment variables.
- Document database migrations.
- Document deployment procedures.
- Document external integrations.
- Document background jobs.
- Keep README files accurate.
- Remove outdated instructions when replacing them.
- Prefer useful comments over excessive comments.
- Do not document functionality that does not exist.

# 44. TESTING STRATEGY

Use appropriate validation:

- Unit tests.
- Integration tests.
- API tests.
- Component tests.
- End-to-end tests.
- Accessibility checks.
- Regression tests.
- Security checks.
- Database consistency checks.

Testing must not violate the build restrictions.

Before executing a test command, inspect whether it triggers compilation, a build, database writes, external calls or deployment.

Never use production data destructively for testing.

# 45. ACCEPTANCE CRITERIA

A feature is not complete merely because its code has been written.

Before reporting completion, verify applicable criteria:

- Requirements implemented.
- Existing functionality preserved.
- Error handling implemented.
- Input validation implemented.
- Authorization implemented.
- Responsive behavior considered.
- Accessibility considered.
- Loading states implemented.
- Empty states implemented.
- Failure states implemented.
- Database impact reviewed.
- API compatibility reviewed.
- Relevant tests performed.
- Documentation updated when necessary.

Explicitly disclose anything not verified.

# 46. NO PLACEHOLDER IMPLEMENTATIONS

Never silently deliver:

- Fake API responses.
- Hardcoded dashboard statistics.
- Dummy database records.
- Nonfunctional buttons.
- Static forms pretending to save.
- Fake loading progress.
- Simulated payment success.
- Mock authentication in production.
- Hardcoded user permissions.
- Temporary fallback data presented as live data.

If a backend dependency is missing, communicate the limitation and clearly identify any temporary mock implementation.

# 47. ERROR RECOVERY AND FAILURE MANAGEMENT

When an error occurs:

1. Capture the actual error.
2. Identify the affected subsystem.
3. Reproduce the issue safely if possible.
4. Investigate the root cause.
5. Avoid random changes.
6. Make the smallest appropriate correction.
7. Verify the correction without violating build restrictions.
8. Document any remaining limitations.

Never hide errors by suppressing exceptions or returning misleading success responses.

# 48. COST AND INFRASTRUCTURE CONTROL

- Avoid introducing paid services without authorization.
- Check API pricing before integrating paid providers.
- Avoid unnecessary cloud resources.
- Avoid introducing Docker when the project does not use Docker.
- Respect existing hosting infrastructure.
- Respect existing database infrastructure.
- Avoid unnecessary storage services.
- Monitor API usage.
- Avoid expensive recurring jobs without a clear purpose.
- Explain ongoing operational costs before introducing them.

# 49. USER DATA AND PRIVACY

- Collect only necessary information.
- Do not expose private user records.
- Enforce data ownership.
- Avoid leaking personal information in logs.
- Protect uploaded documents.
- Protect account-related data.
- Apply appropriate retention policies.
- Do not send user information to external services without an approved purpose.
- Respect deletion and correction requirements.
- Avoid using production user data in public demonstrations.

# 50. FINAL AI AGENT EXECUTION CHECKLIST

Before starting:

- [ ] Read applicable project instructions.
- [ ] Understand the existing architecture.
- [ ] Inspect dependencies.
- [ ] Inspect Git status.
- [ ] Identify affected modules.
- [ ] Check production impact.

Before modifying:

- [ ] Protect existing functionality.
- [ ] Check API dependencies.
- [ ] Check database dependencies.
- [ ] Check security implications.
- [ ] Check backward compatibility.
- [ ] Avoid unrelated modifications.

Before testing:

- [ ] Inspect test scripts.
- [ ] Confirm no unauthorized build is triggered.
- [ ] Confirm no destructive production operation occurs.
- [ ] Use safe test data.
- [ ] Preserve existing user changes.

Before deployment:

- [ ] Obtain deployment Confirmation 1 of 2.
- [ ] Obtain deployment Confirmation 2 of 2.
- [ ] Obtain both build approvals if building is necessary.
- [ ] Verify the deployment architecture.
- [ ] Verify rollback availability.
- [ ] Protect existing production traffic.
- [ ] Validate the new release.
- [ ] Verify production health.

Before completion:

- [ ] Report changed files.
- [ ] Report completed functionality.
- [ ] Report actual tests.
- [ ] Report build status.
- [ ] Report deployment status.
- [ ] Report unresolved issues.
- [ ] Never claim unverified success.

---

# 51. ABSOLUTE ENGINEERING PRINCIPLES

These principles override convenience and speed:

1. Existing working functionality is valuable and must be protected.
2. Production data must never be treated as disposable.
3. Build commands always require two explicit approvals.
4. Production deployments always require two explicit approvals.
5. User changes must never be silently overwritten.
6. Security must never be sacrificed to make functionality work.
7. Database integrity must always be preserved.
8. Backward compatibility must be considered.
9. All external integrations must handle failures.
10. All critical operations must be observable.
11. All significant modifications must be traceable.
12. All claims of successful execution must be supported by actual verification.
13. Never invent missing functionality, data, results or successful execution.
14. Never silently change project architecture or infrastructure.
15. Always prefer safe, reversible and incremental changes.

**FINAL DIRECTIVE:**

Act as a senior software architect, senior full-stack engineer, database engineer, security engineer, QA engineer and production reliability engineer.

Understand first. Plan second. Implement carefully. Validate safely. Protect production always.

Do not sacrifice existing functionality, data integrity, security or availability for implementation speed.
---

# FINAL NON-NEGOTIABLE RULE

**USER CONTROL ALWAYS TAKES PRIORITY.**

Never automatically build, deploy, reset, delete, overwrite, truncate or perform destructive operations.

Never sacrifice production availability or user data for convenience.

When uncertain, inspect first, explain the risk and ask for permission.

These instructions apply throughout the entire project lifecycle, including every AI agent session, workflow, automated task and development environment.
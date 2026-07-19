# Contributing to StadiumOps AI Copilot

Thank you for contributing to the operational intelligence platform for the FIFA World Cup 2026!

## Code & Engineering Boundaries
To maintain high maintainability and score targets, all code contributions must comply with our strict rules:
1. **TypeScript Typing:** Ensure absolute strict typings. Usage of `any` is strictly prohibited.
2. **File Length Limit:** To respect architectural boundaries and avoid long file confusion, **no file should exceed 250 lines of code**.
3. **Barrel Exports:** Export domain features, database types, or helpers using centralized barrel `index.ts` files.
4. **WCAG 2.2 AA Compliance:** Always verify that newly created buttons, panels, inputs, and SVG nodes have keyboard focus rings (`focus-visible:`), clear ARIA role/description attributes, and scale gracefully.

## Development Lifecycle
1. **Install Dependencies:**
   ```bash
   .\.node\npm.cmd install
   ```
2. **Local Dev Run:**
   ```bash
   .\.node\npm.cmd run dev
   ```
3. **Execute Linters:**
   ```bash
   $env:PATH = "$(Resolve-Path .\.node);$env:PATH"; npm run lint
   ```
4. **Run Unit Tests:**
   ```bash
   $env:PATH = "$(Resolve-Path .\.node);$env:PATH"; npm run test
   ```
5. **Verify Production Compilation Build:**
   ```bash
   $env:PATH = "$(Resolve-Path .\.node);$env:PATH"; npm run build
   ```

## Pull Request Guidelines
- Always link the PR checklist template.
- Verify tests remain at 100% statement and line coverage.
- Map changes explicitly to the FIFA World Cup 2026 operational challenge parameters.

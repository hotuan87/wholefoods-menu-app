# ADR-0002: TypeScript

**Date:** 2022 (estimated)  
**Status:** Accepted

## Decision
Use TypeScript for all source files.

## Rationale
Menu API responses have complex nested structures. TypeScript catches type mismatches at build time rather than runtime on player devices.

## Consequences
- All new files must use `.ts`/`.tsx` extensions
- API response types defined in `types/` directory

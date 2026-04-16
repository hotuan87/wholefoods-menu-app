# BUGS

Known bugs in wholefoods-menu-app.

---

## BUG-0001 — TypeScript types may not match current Menu API response
- **Status:** pending sync
- **Severity:** Low
- **Detail:** The `types/` definitions were written against an early version of the Menu API. If the API schema changes, TypeScript errors will surface at build time. Regular type audits needed.

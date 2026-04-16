# Runbook — wholefoods-menu-app

## Severity Levels
| Level | Description | Response Time |
|-------|-------------|---------------|
| P1 | Both menu boards showing errors | 15 min |
| P2 | Single board affected | 1 hour |
| P3 | Stale data / minor visual issues | Next business day |

## First 5 Minutes
1. Check Vercel deployment: https://vercel.com/hotuan87/wholefoods-menu-app
2. Test directly: `https://wholefoods.vercel.app/menu-boards/juices?menu=<known-menuId>`
3. Check Menu API status
4. Check recent deployments for failed builds

## Rollback
Promote previous Vercel deployment from the Vercel dashboard.

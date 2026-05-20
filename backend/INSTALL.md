# SAMSAR Backend — Installation Guide



## Installation

```bash
npm install
# Note: if sqlite3 fails to compile, try:
npm install sqlite3 --build-from-source
# 3. Configure environment
cp .env.example .env
# Edit .env with your values
# 4. Seed demo data
npm run seed
# 5. Start development server
npm run start:dev
```
## Verify Installation
```bash
- Frontend → http://localhost:5173
- API → http://localhost:3001/api
- Swagger → http://localhost:3001/api/docs
# Demo Accounts (after seed)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@samsar.ma | admin123 |


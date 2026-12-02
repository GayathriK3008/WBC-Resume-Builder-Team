# Developer Integration Map

The integration branch preserves the existing Expo Router frontend and combines
the complete implementations across the team branches.

## Developer sources

| Developer | Frontend source | Backend source | Integrated contributions |
| --- | --- | --- | --- |
| Gayathri | `origin/gayathri-frontend` | `origin/gayathri-backend` | Recruiter dashboards, recruiter approvals, company setup, recruiter insights, communication templates |
| Dhana | `origin/dhana-frontend` | `origin/dhana-backend` | Resume UI, resume templates, job-seeker flows, branded frontend assets |
| Abi | `origin/abineyathii-frontend` | `origin/abineyathii-backend` | Job listing filters, application status views, resume CRUD and resume tests |

Additional source branches available on the remote include feature branches
for Gayathri, Dhana, and Abi, plus Krishna's backend/mobile work. Feature
branches remain available and unchanged for developer reference.

## Integrated structure

- Frontend screens: `app/`
- Shared UI components: `components/`
- Frontend state and API services: `src/`
- Backend server and REST API: `backend/`
- Backend routes and controllers: `backend/src/routes/` and `backend/src/controllers/`
- Backend data models: `backend/src/models/`
- Backend scripts and tests: `backend/scripts/` and `backend/tests/`
- Web build output: `dist/`

## Integration decisions

- The Expo Router and Zustand implementation from the combined main frontend
  was retained.
- Gayathri's backend was used as the complete base because it contains recruiter
  workflows, interviews, communication templates, and the broader platform API.
- Abi's resume CRUD controller, model, routes, and resume test were applied
  to improve resume ownership, cloning, version history, and restoration.
- Dhana's PDF template implementation was applied for the broader template set
  and pagination improvements.
- Frontend API URLs now use `EXPO_PUBLIC_API_URL` instead of a developer's
  machine-specific address.

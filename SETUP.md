# Hillcrest SMS setup

## Current implementation status

The public website and portal work as a local browser application. Admissions and contact submissions, students, teachers, classes, attendance, examinations, fees, timetable, library, transport, staff, announcements and settings are stored in localStorage for development.

This is not yet a secure multi-user production system. Browser localStorage must not be used for private school records.

## Demo authentication

- Login: `login.html`
- Signup: `signup.html`
- Public landing: `hillcrest.html` or repository root `index.html`
- Direct portal access redirects to login unless a demo session exists
- Demo administrator: `admin@hillcrest.school` / `admin123`

The demo credentials are development-only and are not Firebase authentication.

## Firebase production setup

1. Create or select a Firebase project.
2. Enable Firebase Authentication email/password provider.
3. Create a Web App in Firebase Project settings.
4. Copy `firebase-config.example.js` to `firebase-config.js` and add the web app configuration.
5. Enable Cloud Firestore and Firebase Storage.
6. Add trusted custom-claims provisioning for administrator, teacher, student, parent, bursar and librarian roles.
7. Replace localStorage access in `hillcrest.js` and `sms.js` with authenticated Firestore service calls.
8. Deploy Firestore Rules and Storage Rules from server-controlled infrastructure.
9. Do not expose service-account private keys in the browser or repository.

## Required backend operations

Privileged operations must run in Firebase Cloud Functions or another trusted backend:

- Admin/teacher role assignment
- Account provisioning
- Result publication
- Sensitive student record changes
- Payment verification
- Parent-child relationship authorization

## Preview

```powershell
python -m http.server 4173
```

Open `http://127.0.0.1:4173/hillcrest.html` and `http://127.0.0.1:4173/portal.html`.

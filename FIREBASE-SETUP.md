# Firebase — manual one-time setup

Everything here needs the Firebase Console / CLI which only you can run.
Two things still need to happen **outside** this repo:

## 1. Authorized domains (so Google sign-in works on the production URL)

1. Open Firebase Console → project `gen-lang-client-0107812146`
   (https://console.firebase.google.com/project/gen-lang-client-0107812146)
2. Go to **Authentication → Settings → Authorized domains**
3. Click **Add domain**
4. Type: `ebrahim-mosqu.vercel.app` → **Add**
5. Repeat the same for the branch alias if you want preview sign-in to work too:
   `ebrahim-mosqu-git-arena-a3-79a0bb-hamzathegodlion-cmds-projects.vercel.app`

## 2. Deploy the Firestore security rules

The app uses the **named** database
`ai-studio-0aec0d00-195b-4bb0-959d-a0b0b1a5331b`. Rules for a named database
must be deployed to that database specifically (the `.firebaserc` and
`firebase.json` in this repo are already wired up for it).

**Path A — Firebase CLI** (from a machine with firebase-tools + login):

```bash
npm install --global firebase-tools
firebase login
firebase deploy --only firestore:ai-studio-0aec0d00-195b-4bb0-959d-a0b0b1a5331b:rules
```

(With the multi-database array form in `firebase.json`, that deploys the rules
of the named database above. If the CLI also asks to deploy indexes, that's the
known behavior of that command — the index file is intentionally omitted.)

**Path B — Firebase Console paste (always works):**

1. Firebase Console → Firestore → select the named database
   `ai-studio-0aec0d00-195b-4bb0-959d-a0b0b1a5331b`
2. Click the **Rules** tab
3. Copy the full contents of `firestore.rules` from this repo into the editor
4. Click **Publish**

After deploying rules, verify:
- Sign in with the bootstrap admin (`ng5669623@gmail.com`) on the production URL
- Confirm the admin dashboard loads (no PERMISSION_DENIED)
- Sign out/in once more to confirm the auth flow is stable

import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  checkBirthDate,
  checkPassword,
  checkUsername,
  displayNameSchema,
  emailSchema,
} from "@ply64/core/validators";
import { Button, Card, Input, useToast } from "@ply64/ui";
import { FreshMfaDialog } from "../auth/FreshMfaDialog";
import { PasswordStrengthMeter } from "../auth/PasswordStrengthMeter";
import {
  cancelAccountDeletion,
  changePassword,
  requestAccountDeletion,
  updateProfile,
} from "../../services/account";
import { describeAccountResult, describeAuthError } from "../../services/authErrors";
import { authRedirectUrl } from "../../services/authRedirect";
import { checkPasswordBreached } from "../../services/hibp";
import { getSupabase, isSupabaseConfigured } from "../../services/supabase";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";
import { addDaysIso, formatDate } from "../../lib/formatDate";

function GuestCard() {
  return (
    <Card className="flex max-w-xl flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold">{en.account.guestTitle}</h2>
        <p className="mt-1 text-sm text-text-2">
          {isSupabaseConfigured ? en.account.guestBody : en.auth.signIn.unconfigured}
        </p>
      </div>
      {isSupabaseConfigured ? (
        <div className="flex flex-wrap gap-2">
          <Link to="/auth/sign-in" className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-accent px-5 font-semibold text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            {en.account.signIn}
          </Link>
          <Link to="/auth/sign-up" className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-bg-3 px-5 font-semibold text-text-1 hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            {en.account.signUp}
          </Link>
        </div>
      ) : null}
    </Card>
  );
}

export function AccountPanel() {
  const status = useAuthStore((state) => state.status);
  if (status !== "signed_in") return <GuestCard />;
  return <SignedInAccount />;
}

function SignedInAccount() {
  const profile = useAuthStore((state) => state.profile);
  const email = useAuthStore((state) => state.email);
  const refresh = useAuthStore((state) => state.refresh);
  const signOut = useAuthStore((state) => state.signOut);
  const { toast } = useToast();

  const [username, setUsername] = useState(profile?.username ?? "");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [birthDate, setBirthDate] = useState(profile?.birth_date ?? "");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const [freshOpen, setFreshOpen] = useState(false);
  const pendingAction = useRef<(() => Promise<void>) | null>(null);

  function guardFresh(run: () => Promise<void>) {
    const state = useAuthStore.getState();
    if (state.factors.length > 0 && !state.freshMfa) {
      pendingAction.current = run;
      setFreshOpen(true);
      return;
    }
    void run();
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setProfileError(null);
    const cleanUsername = username.trim();
    if (checkUsername(cleanUsername) !== null) {
      setProfileError(en.auth.errors.invalidUsername);
      return;
    }
    if (!displayNameSchema.safeParse(displayName).success) {
      setProfileError(en.auth.errors.invalidDisplayName);
      return;
    }
    const cleanBirth = birthDate.trim();
    if (cleanBirth && checkBirthDate(cleanBirth) !== null) {
      setProfileError(en.auth.errors.invalidBirthDate);
      return;
    }
    setProfileBusy(true);
    try {
      const result = await updateProfile({
        username: cleanUsername,
        displayName: displayName.trim(),
        birthDate: cleanBirth || null,
      });
      if (result === "ok") {
        await refresh();
        toast({ message: en.account.saved, tone: "success" });
      } else {
        setProfileError(describeAccountResult(result));
      }
    } catch {
      setProfileError(en.auth.errors.generic);
    }
    setProfileBusy(false);
  }

  async function runChangeEmail() {
    setEmailError(null);
    setEmailBusy(true);
    try {
      const { error } = await getSupabase().auth.updateUser(
        { email: newEmail.trim() },
        { emailRedirectTo: authRedirectUrl() },
      );
      if (error) {
        setEmailError(describeAuthError(error, en.auth.errors.generic));
      } else {
        setNewEmail("");
        toast({ message: en.account.emailSent, tone: "success" });
      }
    } catch {
      setEmailError(en.auth.errors.generic);
    }
    setEmailBusy(false);
  }

  function submitEmail(event: FormEvent) {
    event.preventDefault();
    setEmailError(null);
    const parsed = emailSchema.safeParse(newEmail);
    if (!parsed.success) {
      setEmailError(en.auth.errors.invalidEmail);
      return;
    }
    setNewEmail(parsed.data);
    guardFresh(runChangeEmail);
  }

  async function runChangePassword() {
    setPasswordError(null);
    setPasswordBusy(true);
    try {
      const result = await changePassword(currentPassword, newPassword);
      if (result === "ok") {
        setCurrentPassword("");
        setNewPassword("");
        await refresh();
        toast({ message: en.account.passwordChanged, tone: "success" });
      } else {
        setPasswordError(describeAccountResult(result));
      }
    } catch {
      setPasswordError(en.auth.errors.generic);
    }
    setPasswordBusy(false);
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    setPasswordError(null);
    if (checkPassword(newPassword) !== null) {
      setPasswordError(en.auth.errors.weakPassword);
      return;
    }
    const breach = await checkPasswordBreached(newPassword);
    if (breach.breached) {
      setPasswordError(en.auth.signUp.breachError);
      return;
    }
    guardFresh(runChangePassword);
  }

  async function runDeletion() {
    setDeleteError(null);
    setDeleteBusy(true);
    try {
      const result = await requestAccountDeletion(deletePassword);
      if (result === "ok") {
        setDeletePassword("");
        await refresh();
        toast({ message: en.account.deletionDone, tone: "info" });
      } else {
        setDeleteError(describeAccountResult(result));
      }
    } catch {
      setDeleteError(en.auth.errors.generic);
    }
    setDeleteBusy(false);
  }

  function submitDeletion(event: FormEvent) {
    event.preventDefault();
    if (!deletePassword) return;
    guardFresh(runDeletion);
  }

  return (
    <div className="flex max-w-xl flex-col gap-5">
      {profile?.deletion_requested_at ? (
        <Card className="flex flex-col gap-3 border-danger/50">
          <p className="text-sm text-text-1">
            {en.account.deletionRequested(formatDate(addDaysIso(profile.deletion_requested_at, 14)))}
          </p>
          <div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void cancelAccountDeletion().then(async () => {
                  await refresh();
                  toast({ message: en.account.deletionCancelled, tone: "success" });
                });
              }}
            >
              {en.account.deletionCancel}
            </Button>
          </div>
        </Card>
      ) : null}

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold">{en.account.profileTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.account.profileDescription}</p>
        </div>
        <form onSubmit={(event) => void saveProfile(event)} className="flex flex-col gap-4" noValidate>
          <Input label={en.account.usernameLabel} value={username} onChange={(event) => setUsername(event.target.value)} maxLength={20} spellCheck={false} disabled={profileBusy} />
          <Input label={en.account.displayNameLabel} value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} disabled={profileBusy} />
          <Input label={en.account.birthDateLabel} hint={en.account.birthDateHint} type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} disabled={profileBusy} />
          {profileError ? <p role="alert" className="text-sm text-danger">{profileError}</p> : null}
          <div>
            <Button type="submit" disabled={profileBusy}>{profileBusy ? en.account.saving : en.account.save}</Button>
          </div>
        </form>
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold">{en.account.emailTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.account.emailCurrent(email ?? "")}</p>
        </div>
        <form onSubmit={submitEmail} className="flex flex-col gap-4" noValidate>
          <Input label={en.account.newEmailLabel} type="email" autoComplete="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} disabled={emailBusy} />
          {emailError ? <p role="alert" className="text-sm text-danger">{emailError}</p> : null}
          <div>
            <Button type="submit" variant="secondary" disabled={emailBusy || newEmail.trim().length === 0}>{emailBusy ? en.account.changingEmail : en.account.changeEmail}</Button>
          </div>
        </form>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">{en.account.passwordTitle}</h2>
        <form onSubmit={(event) => void submitPassword(event)} className="flex flex-col gap-4" noValidate>
          <Input label={en.account.currentPasswordLabel} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} disabled={passwordBusy} />
          <Input label={en.account.newPasswordLabel} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} disabled={passwordBusy} />
          {newPassword.length > 0 ? <PasswordStrengthMeter password={newPassword} /> : null}
          {passwordError ? <p role="alert" className="text-sm text-danger">{passwordError}</p> : null}
          <div>
            <Button type="submit" disabled={passwordBusy || !currentPassword || !newPassword}>{passwordBusy ? en.account.changingPassword : en.account.changePassword}</Button>
          </div>
        </form>
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold">{en.account.signOutTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.account.signOutBody}</p>
        </div>
        <div>
          <Button variant="secondary" onClick={() => void signOut("local")}>{en.account.signOut}</Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 border-danger/40">
        <div>
          <h2 className="text-lg font-bold">{en.account.deletionTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.account.deletionBody}</p>
        </div>
        <form onSubmit={submitDeletion} className="flex flex-col gap-4" noValidate>
          <Input label={en.account.deletionConfirmLabel} type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} disabled={deleteBusy} />
          {deleteError ? <p role="alert" className="text-sm text-danger">{deleteError}</p> : null}
          <div>
            <Button type="submit" variant="danger" disabled={deleteBusy || deletePassword.length === 0}>{deleteBusy ? en.account.saving : en.account.deletionAction}</Button>
          </div>
        </form>
      </Card>

      <FreshMfaDialog
        open={freshOpen}
        onClose={() => {
          setFreshOpen(false);
          pendingAction.current = null;
        }}
        onVerified={() => {
          const action = pendingAction.current;
          pendingAction.current = null;
          if (action) void action();
        }}
      />
    </div>
  );
}

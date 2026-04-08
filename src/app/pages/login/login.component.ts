import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { sampleAccounts, type AccountProfile, type LoginStep, type UserRole } from '../../portal.data';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  protected readonly sampleAccounts = sampleAccounts;
  protected readonly loginStep = signal<LoginStep>('username');
  protected readonly username = signal('');
  protected readonly password = signal('');
  protected readonly usernameError = signal('');
  protected readonly passwordError = signal('');
  protected readonly recoveryMessage = signal('');
  protected readonly showForgotPassword = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly submitted = signal(false);
  protected readonly isSigningIn = signal(false);
  protected readonly selectedRole = signal<UserRole>('OWNERS');
  protected readonly activeProfile = signal<AccountProfile | null>(null);

  constructor(private readonly router: Router) {}

  protected onUsernameChange(value: string): void {
    this.username.set(value);
    this.usernameError.set('');
  }

  protected onPasswordChange(value: string): void {
    this.password.set(value);
    this.passwordError.set('');
  }

  protected continueToPassword(): void {
    this.submitted.set(true);
    this.usernameError.set('');

    const normalizedUsername = this.username().trim().toLowerCase();
    if (!normalizedUsername) {
      this.usernameError.set('Required ang username bago magpatuloy.');
      return;
    }

    this.username.set(normalizedUsername);

    const profile = this.sampleAccounts.find(({ username }) => username === normalizedUsername) ?? null;
    if (!profile) {
      this.activeProfile.set(null);
      this.usernameError.set('Username not found. Demo accounts lang muna ang pwedeng gamitin.');
      return;
    }

    this.activeProfile.set(profile);
    this.selectedRole.set(profile.role);
    this.loginStep.set('password');
    this.submitted.set(false);
  }

  protected goBackToUsername(): void {
    this.loginStep.set('username');
    this.password.set('');
    this.passwordError.set('');
    this.recoveryMessage.set('');
    this.showForgotPassword.set(false);
    this.showPassword.set(false);
    this.submitted.set(false);
  }

  protected async signIn(): Promise<void> {
    this.submitted.set(true);
    this.passwordError.set('');

    if (!this.password().trim()) {
      this.passwordError.set('Required ang password para makapasok sa portal.');
      return;
    }

    const profile = this.activeProfile();
    if (!profile || this.password().trim() !== profile.password) {
      this.passwordError.set('Incorrect password. Pakigamit ang tamang demo password.');
      return;
    }

    this.isSigningIn.set(true);
    localStorage.setItem('br9_display_name', profile.displayName);
    localStorage.setItem('br9_role', profile.role);
    localStorage.setItem('br9_username', profile.username);

    try {
      await this.pauseForLoader(900);
      await this.router.navigate(['/dashboard']);
    } finally {
      this.isSigningIn.set(false);
    }
  }

  protected useDemoAccount(account: AccountProfile): void {
    this.username.set(account.username);
    this.password.set('');
    this.recoveryMessage.set('');
    this.showForgotPassword.set(false);
    this.showPassword.set(false);
    this.selectedRole.set(account.role);
    this.activeProfile.set(account);
    this.loginStep.set('password');
    this.submitted.set(false);
    this.usernameError.set('');
    this.passwordError.set('');
  }

  protected openForgotPassword(): void {
    this.showForgotPassword.set(true);

    const profile = this.activeProfile();
    if (!profile) {
      this.recoveryMessage.set('Select a valid demo username first before requesting password help.');
      return;
    }

    this.recoveryMessage.set(`For demo use, the password for ${profile.username} is ${profile.password}.`);
  }

  protected closeForgotPassword(): void {
    this.showForgotPassword.set(false);
    this.recoveryMessage.set('');
  }

  private pauseForLoader(durationMs: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, durationMs);
    });
  }
}

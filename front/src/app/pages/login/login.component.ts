import { Component, DestroyRef, inject } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { SessionInformation } from "../../core/models/sessionInformation.interface";
import { SessionService } from "../../core/service/session.service";
import { LoginRequest } from "../../core/models/loginRequest.interface";
import { AuthService } from "../../core/service/auth.service";
import { MaterialModule } from "../../shared/material.module";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

@Component({
  selector: "app-login",
  imports: [MaterialModule],
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent {
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private sessionService = inject(SessionService);

  public hide = true;
  public onError = false;

  public form = this.fb.group({
    email: [
      "",
      [
        Validators.required,
        Validators.email,
      ],
    ],
    password: [
      "",
      [
        Validators.required,
        Validators.min(3),
      ],
    ],
  });

  public submit(): void {
    if (this.form.invalid) return;
    const loginRequest = this.form.value as LoginRequest;
    this.authService.login(loginRequest).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (response: SessionInformation) => {
        this.sessionService.logIn(response);
        this.router.navigate(["/sessions"]);
      },
      error: () => this.onError = true,
    });
  }
}

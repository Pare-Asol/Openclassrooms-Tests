import { HttpClientModule, provideHttpClient } from "@angular/common/http";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { expect, jest } from "@jest/globals";

import { RegisterComponent } from "./register.component";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { Router } from "@angular/router";

describe("RegisterComponent", () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let httpCtrl: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RegisterComponent,

        BrowserAnimationsModule,
        HttpClientModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    })
      .compileComponents();

    httpCtrl = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  function setInputValue(input: HTMLInputElement, value: string): void {
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.blur();
  }

  it("should log in and navigate to /sessions on successful login", () => {
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, "navigate").mockResolvedValue(
      true,
    );
    const host = fixture.nativeElement as HTMLElement;
    const firstNameInput = host.querySelector(
      'input[formControlName="firstName"]',
    ) as HTMLInputElement;
    const lastNameInput = host.querySelector(
      'input[formControlName="lastName"]',
    ) as HTMLInputElement;
    const emailInput = host.querySelector(
      'input[formControlName="email"]',
    ) as HTMLInputElement;
    const passwordInput = host.querySelector(
      'input[formControlName="password"]',
    ) as HTMLInputElement;
    const buttonSubmit = host.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    setInputValue(firstNameInput, "firstname");
    setInputValue(lastNameInput, "lastname");
    setInputValue(emailInput, "good@email.com");
    setInputValue(passwordInput, "password");

    fixture.detectChanges();

    buttonSubmit.click();

    httpCtrl.expectOne(`/api/auth/register`).flush(null);

    expect(navigateSpy).toHaveBeenCalledWith(["/login"]);
  });
});

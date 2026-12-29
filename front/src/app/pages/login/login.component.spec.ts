import { ComponentFixture, TestBed } from "@angular/core/testing";
import { expect, jest } from "@jest/globals";
import { LoginComponent } from "./login.component";
import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { Router } from "@angular/router";

describe("LoginComponent", () => {
  let component: LoginComponent;
  let httpCtrl: HttpTestingController;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpCtrl = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpCtrl.verify();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should not send login information to a http request if email is invalid", () => {
    component.form.patchValue({
      email: "",
      password: "password",
    });

    component.submit();

    httpCtrl.expectNone(`/api/auth/login`);
  });

  it("should not send login information to a http request if password is invalid", () => {
    component.form.patchValue({
      email: "email@test.com",
      password: "",
    });

    component.submit();

    httpCtrl.expectNone(`/api/auth/login`);
  });

  it("should send login information to a post http request if email and password are valid", () => {
    component.form.patchValue({
      email: "email@test.com",
      password: "password",
    });

    component.submit();

    const req = httpCtrl.expectOne(`/api/auth/login`);
    expect(req.request.method).toBe("POST");
    expect(req.request.body).toEqual({
      email: "email@test.com",
      password: "password",
    });
  });

  it("should set onError to true when login fails", () => {
    component.form.patchValue({
      email: "email@test.com",
      password: "password",
    });

    component.submit();

    const req = httpCtrl.expectOne("/api/auth/login");
    req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });

    expect(component.onError).toBe(true);
  });

  describe("Integration test of LoginComponent", () => {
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
      const emailInput = host.querySelector(
        'input[type="email"]',
      ) as HTMLInputElement;
      const passwordInput = host.querySelector(
        'input[type="password"]',
      ) as HTMLInputElement;
      const buttonSubmit = host.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;

      const mockResponse = {
        token: "fake-jwt",
        type: "Bearer",
        id: 1,
        username: "user",
        firstName: "Jane",
        lastName: "Doe",
        admin: false,
      };

      setInputValue(emailInput, "good@email.com");
      setInputValue(passwordInput, "password");

      fixture.detectChanges();

      buttonSubmit.click();

      const req = httpCtrl.expectOne(`/api/auth/login`);
      req.flush(mockResponse);

      expect(navigateSpy).toHaveBeenCalledWith(["/sessions"]);
    });

    it("should display an error message in the DOM when login fails", () => {
      const host = fixture.nativeElement as HTMLElement;
      const emailInput = host.querySelector(
        'input[type="email"]',
      ) as HTMLInputElement;
      const passwordInput = host.querySelector(
        'input[type="password"]',
      ) as HTMLInputElement;
      const buttonSubmit = host.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;

      setInputValue(emailInput, "bad@email.com");
      setInputValue(passwordInput, "password");

      fixture.detectChanges();

      buttonSubmit.click();

      const req = httpCtrl.expectOne("/api/auth/login");
      req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });

      fixture.detectChanges();

      const errorEl = host.querySelector(
        '[data-testid="login-error"]',
      );

      expect(errorEl).not.toBeNull();
    });

    it("should not display error message in the DOM when login success", () => {
      const mockResponse = {
        token: "fake-jwt",
        type: "Bearer",
        id: 1,
        username: "user",
        firstName: "Jane",
        lastName: "Doe",
        admin: false,
      };

      const host = fixture.nativeElement as HTMLElement;
      const emailInput = host.querySelector(
        'input[type="email"]',
      ) as HTMLInputElement;
      const passwordInput = host.querySelector(
        'input[type="password"]',
      ) as HTMLInputElement;
      const buttonSubmit = host.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;

      setInputValue(emailInput, "good@email.com");
      setInputValue(passwordInput, "password");

      fixture.detectChanges();

      buttonSubmit.click();

      const req = httpCtrl.expectOne("/api/auth/login");
      req.flush(mockResponse);

      fixture.detectChanges();

      const errorEl = host.querySelector(
        '[data-testid="login-error"]',
      );

      expect(errorEl).toBeNull();
    });
  });
});

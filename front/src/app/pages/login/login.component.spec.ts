import { ComponentFixture, TestBed } from "@angular/core/testing";
import { expect, jest } from "@jest/globals";
import { LoginComponent } from "./login.component";
import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { Router } from "@angular/router";
import { AuthService } from "../../core/service/auth.service";
import { SessionService } from "../../core/service/session.service";
import { of, throwError } from "rxjs";

describe("LoginComponent (unit)", () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  let authServiceMock: { login: jest.Mock };
  let sessionServiceMock: { logIn: jest.Mock };
  let routerMock: { navigate: jest.Mock };

  beforeEach(async () => {
    authServiceMock = { login: jest.fn() };
    sessionServiceMock = { logIn: jest.fn() };
    routerMock = { navigate: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should send login information to a post http request if email and password are valid", () => {
    const mockInfo = {
      email: "email@test.com",
      password: "password",
    };

    const mockResponse = { token: "jwt", id: 1 } as any;
    authServiceMock.login.mockReturnValue(of(mockResponse));

    component.form.patchValue(mockInfo);

    component.submit();

    expect(authServiceMock.login).toHaveBeenCalledTimes(1);
    expect(authServiceMock.login).toHaveBeenCalledWith(mockInfo);
    expect(sessionServiceMock.logIn).toHaveBeenCalledWith(mockResponse);

    expect(routerMock.navigate).toHaveBeenCalledWith(["/sessions"]);
    expect(component.onError).toBe(false);
  });

  it("should set onError to true when authService.login fails", () => {
    authServiceMock.login.mockReturnValue(throwError(() => new Error("401")));
    component.form.patchValue({ email: "email@test.com", password: "wrong" });

    component.submit();

    expect(component.onError).toBe(true);
  });

  it("should set onError to true when authService.login fails", () => {
    authServiceMock.login.mockReturnValue(throwError(() => new Error("401")));
    
    component.form.patchValue({ email: "email@test.com", password: "" });

    component.submit();

    expect(component.onError).toBe(false);
  });
});

describe("LoginComponent (integration)", () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  let httpCtrl: HttpTestingController;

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
});

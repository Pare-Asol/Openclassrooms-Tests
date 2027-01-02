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

describe("RegisterComponent (integration)", () => {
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

  it("should log in and navigate to /sessions on successful login", () => {
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, "navigate").mockResolvedValue(
      true,
    );

    component.form.patchValue({
      firstName: "firstname",
      lastName: "lastname",
      email: "good@email.com",
      password: "password",
    });

    component.submit();

    httpCtrl.expectOne(`/api/auth/register`).flush(null);

    expect(navigateSpy).toHaveBeenCalledWith(["/login"]);
  });

  it("should not log in and navigate to /sessions on failed login", () => {
    component.form.patchValue({
      firstName: "firstname",
      lastName: "lastname",
      email: "bad@email.com",
      password: "not a password",
    });

    component.submit();

    httpCtrl.expectOne(`/api/auth/register`).flush("Unauthorized", { status: 401, statusText: "Unauthorized" });

    expect(component.onError).toBe(true);
  });
});

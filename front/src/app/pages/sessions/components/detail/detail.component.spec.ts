import { provideHttpClient } from "@angular/common/http";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ReactiveFormsModule } from "@angular/forms";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { RouterTestingModule } from "@angular/router/testing";
import { expect, jest } from "@jest/globals";
import { SessionService } from "../../../../core/service/session.service";

import { DetailComponent } from "./detail.component";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { Router } from "@angular/router";
import { Session } from "../../../../core/models/session.interface";
import { Teacher } from "../../../../core/models/teacher.interface";
import { SessionInformation } from "../../../../core/models/sessionInformation.interface";

describe("DetailComponent (integration)", () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;
  let httpCtrl: HttpTestingController;
  let router: Router;
  let sessionService: SessionService;

  const mockSessionInformation: SessionInformation = {
    token: "jwt-mock",
    type: "type",
    id: 1,
    username: "username",
    firstName: "firstname",
    lastName: "lastname",
    admin: true,
  };

  const mockSession: Session = {
    id: 67,
    name: "name",
    description: "session bien",
    date: new Date(),
    teacher_id: 65,
    users: [83, 96],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const teacher: Teacher = {
    id: 65,
    firstName: "Jane",
    lastName: "Doe",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DetailComponent,

        RouterTestingModule,
        MatSnackBarModule,
        ReactiveFormsModule,
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpCtrl = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    sessionService = TestBed.inject(SessionService);

    sessionService.sessionInformation = mockSessionInformation;

    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;

    component.sessionId = "42";
    component.userId = "57";

    fixture.detectChanges();

    testSessionFetch();
  });

  function testSessionFetch() {
    httpCtrl.expectOne((r) =>
      r.method === "GET" &&
      r.url ===
        `api/session/42`
    ).flush(mockSession);

    httpCtrl.expectOne((r) =>
      r.method === "GET" &&
      r.url ===
        `api/teacher/65`
    ).flush(teacher);
  }

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should navigate to last page checked", () => {
    const backSpy = jest.spyOn(window.history, "back").mockImplementation(
      () => {},
    );

    component.back();

    expect(backSpy).toHaveBeenCalledTimes(1);
    backSpy.mockRestore();
  });

  it("should navigate to /sessions when a delete sucess", () => {
    const navigateSpy = jest.spyOn(router, "navigate").mockResolvedValue(
      true,
    );

    component.delete();

    httpCtrl.expectOne((r) =>
      r.method === "DELETE" && r.url === `api/session/42`
    ).flush(null);

    expect(navigateSpy).toHaveBeenCalledWith(["sessions"]);
  });

  it("should launch participate, detail and teacher http request when a user participation sucess", () => {
    component.participate();

    httpCtrl.expectOne((r) =>
      r.method === "POST" &&
      r.url ===
        `api/session/42/participate/57`
    ).flush(null);

    testSessionFetch();
  });

  it("should launch participate, detail and teacher http request when a user unparticipation sucess", () => {
    component.unParticipate();

    httpCtrl.expectOne((r) =>
      r.method === "DELETE" &&
      r.url ===
        `api/session/42/participate/57`
    ).flush(null);

    testSessionFetch();
  });
});

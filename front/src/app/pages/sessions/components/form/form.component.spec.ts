import { ComponentFixture, TestBed } from "@angular/core/testing";
import { expect, jest } from "@jest/globals";

import { FormComponent } from "./form.component";

import {
  ActivatedRoute,
  convertToParamMap,
  ParamMap,
  Params,
  Router,
} from "@angular/router";
import { SessionApiService } from "../../../../core/service/session-api.service";
import { Session } from "../../../../core/models/session.interface";
import { of } from "rxjs";
import { TeacherService } from "../../../../core/service/teacher.service";
import { SessionInformation } from "../../../../core/models/sessionInformation.interface";
import { SessionService } from "../../../../core/service/session.service";

describe("FormComponent (unit)", () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;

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

  const newValue = { name: "new name" };

  const teachers = [{ id: 1, firstName: "Jane", lastName: "Doe" }];

  let sessionApiServiceMock: {
    detail: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
  };
  const teacherServiceMock = { all: jest.fn().mockReturnValue(of(teachers)) };
  const routerMock = { navigate: jest.fn(), url: "" };
  const sessionServiceMock = {
    sessionInformation: { ...mockSessionInformation },
  };
  const paramMap = convertToParamMap({ id: "42" });
  const activatedRouteMock = { snapshot: { paramMap } };

  beforeEach(async () => {
    jest.clearAllMocks();
    sessionServiceMock.sessionInformation = { ...mockSessionInformation };
    routerMock.url = "";

    sessionApiServiceMock = {
      detail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        FormComponent,
      ],
      providers: [
        { provide: SessionApiService, useValue: sessionApiServiceMock },
        { provide: TeacherService, useValue: teacherServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: SessionService, useValue: sessionServiceMock },
      ],
    }).compileComponents();
  });

  it("should navigate to /sessions on successful session update", () => {
    sessionApiServiceMock.detail.mockReturnValue(of(mockSession));
    sessionApiServiceMock.update.mockReturnValue(
      of({ ...mockSession, name: "new name" }),
    );

    routerMock.url = "/sessions/update/42";
    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(sessionApiServiceMock.detail).toHaveBeenCalledTimes(1);

    component.sessionForm?.patchValue(newValue);

    component.submit();

    expect(sessionApiServiceMock.update).toHaveBeenCalledTimes(1);
    expect(sessionApiServiceMock.update).toHaveBeenCalledWith(
      "42",
      { ...component.sessionForm?.value, ...newValue },
    );

    expect(routerMock.navigate).toHaveBeenCalledWith(["sessions"]);
  });

  it("should navigate to /sessions on successful session create", async () => {
    sessionApiServiceMock.detail.mockReturnValue(of(mockSession));
    sessionApiServiceMock.create.mockReturnValue(of(mockSession));

    routerMock.url = "/sessions/create";
    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(sessionApiServiceMock.detail).toHaveBeenCalledTimes(0);

    component.sessionForm?.patchValue(newValue);

    component.submit();

    expect(sessionApiServiceMock.create).toHaveBeenCalledTimes(1);
    expect(sessionApiServiceMock.create).toHaveBeenCalledWith(
      component.sessionForm?.value,
    );

    expect(routerMock.navigate).toHaveBeenCalledWith(["sessions"]);
  });
});

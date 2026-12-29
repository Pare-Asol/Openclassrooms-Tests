import { provideHttpClient } from "@angular/common/http";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { expect, jest } from "@jest/globals";
import { SessionService } from "../../../../core/service/session.service";

import { FormComponent } from "./form.component";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { ActivatedRoute, provideRouter, Router } from "@angular/router";

describe("FormComponent", () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let httpCtrl: HttpTestingController;
  let router: Router;

  const mockSessionService = {
    sessionInformation: {
      admin: true,
    },
  };

  const teachers = [{ id: 1, firstName: "Jane", lastName: "Doe" }];

  const createComponent = () => {
    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // lance ngOnInit
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormComponent,
      ],
      providers: [
        { provide: SessionService, useValue: mockSessionService },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    httpCtrl = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    httpCtrl.verify();
  });

  it("should create", () => {
    createComponent();
    httpCtrl.expectOne("api/teacher").flush(teachers);

    expect(component).toBeTruthy();
  });

  describe("Integration test of FormComponent", () => {
    function setInputValue(input: HTMLInputElement, value: string): void {
      input.focus();
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.blur();
    }

    it("should navigate to /sessions on successful session creation", async () => {
      jest.spyOn(router, "url", "get").mockReturnValue("/sessions/create");

      createComponent();
      httpCtrl.expectOne("api/teacher").flush(teachers);

      const host = fixture.nativeElement as HTMLElement;
      const navigateSpy = jest.spyOn(router, "navigate").mockResolvedValue(
        true,
      );
      fixture.detectChanges();

      const nameInput = host.querySelector(
        'input[formControlName="name"]',
      ) as HTMLInputElement;
      const dateInput = host.querySelector(
        'input[formControlName="date"]',
      ) as HTMLInputElement;
      const descriptionTextarea = host.querySelector(
        'textarea[formControlName="description"]',
      ) as HTMLTextAreaElement;

      const selectTrigger = host.querySelector(
        'mat-select[formControlName="teacher_id"]',
      ) as HTMLElement;
      const buttonSubmit = host.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;

      component.onUpdate = false;

      setInputValue(nameInput, "name");
      setInputValue(dateInput, "2026-05-14");

      selectTrigger.click();
      fixture.detectChanges();

      const options = document.querySelectorAll<HTMLElement>(
        '[data-testid="option"]',
      );
      options[0].click();
      fixture.detectChanges();

      descriptionTextarea.value = "Séance douce";
      descriptionTextarea.dispatchEvent(new Event("input"));

      fixture.detectChanges();

      buttonSubmit.click();

      const req = httpCtrl.expectOne(`api/session`);
      req.flush({});

      expect(navigateSpy).toHaveBeenCalledWith(["sessions"]);
    });

    it("should navigate to /sessions on successful session update", async () => {
      jest.spyOn(router, "url", "get").mockReturnValue("/sessions/update/1");
      const route = TestBed.inject(ActivatedRoute);
      jest.spyOn(route.snapshot.paramMap, "get").mockReturnValue("1");

      createComponent();
      httpCtrl.expectOne("api/session/1").flush({
        id: 1,
        name: "Yoga",
        description: "Séance du matin",
        date: "2026-01-15",
        teacher_id: 1,
        users: [],
      });
      fixture.detectChanges();

      httpCtrl.expectOne("api/teacher").flush(teachers);
      fixture.detectChanges();

      const host = fixture.nativeElement as HTMLElement;
      const navigateSpy = jest.spyOn(router, "navigate").mockResolvedValue(
        true,
      );

      const nameInput = host.querySelector(
        'input[formControlName="name"]',
      ) as HTMLInputElement;
      const dateInput = host.querySelector(
        'input[formControlName="date"]',
      ) as HTMLInputElement;
      const descriptionTextarea = host.querySelector(
        'textarea[formControlName="description"]',
      ) as HTMLTextAreaElement;

      const selectTrigger = host.querySelector(
        'mat-select[formControlName="teacher_id"]',
      ) as HTMLElement;
      const buttonSubmit = host.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement;

      component.onUpdate = true;

      setInputValue(nameInput, "name");
      setInputValue(dateInput, "2026-05-14");

      selectTrigger.click();
      fixture.detectChanges();

      const options = document.querySelectorAll<HTMLElement>(
        '[data-testid="option"]',
      );
      options[0].click();
      fixture.detectChanges();

      descriptionTextarea.value = "Séance douce";
      descriptionTextarea.dispatchEvent(new Event("input"));

      fixture.detectChanges();

      buttonSubmit.click();

      const req = httpCtrl.expectOne((r) => r.method === "PUT");
      expect(req.request.body).toMatchObject({ name: "name" });
      req.flush({});

      expect(navigateSpy).toHaveBeenCalledWith(["sessions"]);
    });
  });
});

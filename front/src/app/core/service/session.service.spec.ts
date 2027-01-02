import { TestBed } from '@angular/core/testing';
import { expect } from '@jest/globals';

import { SessionService } from './session.service';
import { SessionInformation } from '../models/sessionInformation.interface';

describe('SessionService', () => {
  let service: SessionService;

  const mockSessionInformation: SessionInformation = {
    token: "jwt-mock",
    type: "type",
    id: 1,
    username: "username",
    firstName: "firstname",
    lastName: "lastname",
    admin: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it("should change isLogged value at succesful logIn or logOut", () => {
    expect(service.isLogged).toBe(false);
    
    service.logIn(mockSessionInformation);

    expect(service.isLogged).toBe(true);

    service.logOut()

    expect(service.isLogged).toBe(false);
  })
});

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';

/** Body of POST /users and POST /tokens of the Hostera RESTful API. */
export interface CredentialsResource {
  username: string;
  password: string;
}

export interface SignUpResource extends CredentialsResource {
  fullName: string;
}

export interface UserResource {
  id: number;
  username: string;
  organizationId: number;
  fullName: string;
  role: string;
}

export interface AuthenticatedUserResource {
  id: number;
  username: string;
  fullName: string;
  role: string;
  organizationId: number;
  token: string;
}

/**
 * Infrastructure gateway for the authentication endpoints of the RESTful API. Signing up starts a
 * new organization whose operations manager is the new user.
 */
@Injectable({ providedIn: 'root' })
export class AuthenticationApiService extends BaseApiService {
  signUp(resource: SignUpResource): Observable<UserResource> {
    return this.http.post<UserResource>(
      `${this.baseUrl}${environment.authenticationEndpointPath}/sign-up`,
      resource,
    );
  }

  signIn(
    credentials: CredentialsResource,
  ): Observable<AuthenticatedUserResource> {
    return this.http.post<AuthenticatedUserResource>(
      `${this.baseUrl}${environment.authenticationEndpointPath}/sign-in`,
      credentials,
    );
  }
}

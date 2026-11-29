import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import { AccessEventResource } from './access-event.assembler';
import { CredentialResource } from './credential.assembler';
import { StaffMemberResource } from './staff-member.assembler';

/**
 * Infrastructure gateway for the Access Control bounded context. Credentials are never edited:
 * they are encoded, revoked or replaced through their own operations, which keep the history.
 */
@Injectable({ providedIn: 'root' })
export class AccessControlApiService extends BaseApiService {
  /** Most recent access events read at once. */
  static readonly accessEventsPageSize = 200;

  private propertyUrl(propertyId: number | null, collection: string): string {
    return `${this.baseUrl}${environment.propertiesEndpointPath}/${propertyId}/${collection}`;
  }

  private credentialUrl(credentialId: number | null): string {
    return `${this.baseUrl}${environment.credentialsEndpointPath}/${credentialId}`;
  }

  getCredentials(
    propertyId: number,
  ): Observable<HttpResponse<CredentialResource[]>> {
    return this.http.get<CredentialResource[]>(
      this.propertyUrl(propertyId, 'rfid-credentials'),
      { observe: 'response' },
    );
  }

  /** Encodes the credential of a staff member. */
  issueStaffCredential(
    propertyId: number | null,
    resource: object,
  ): Observable<HttpResponse<CredentialResource>> {
    return this.http.post<CredentialResource>(
      `${this.propertyUrl(propertyId, 'rfid-credentials')}/encode/staff-credential`,
      resource,
      {
        observe: 'response',
      },
    );
  }

  revokeCredential(
    credentialId: number | null,
    resource: object,
  ): Observable<HttpResponse<CredentialResource>> {
    return this.http.post<CredentialResource>(
      `${this.credentialUrl(credentialId)}/revoke`,
      resource,
      { observe: 'response' },
    );
  }

  /** Revokes a credential as replaced and encodes a new card; answers the new credential. */
  replaceCredential(
    credentialId: number | null,
    resource: object,
  ): Observable<HttpResponse<CredentialResource>> {
    return this.http.post<CredentialResource>(
      `${this.credentialUrl(credentialId)}/replace`,
      resource,
      { observe: 'response' },
    );
  }

  getStaffMembers(
    propertyId: number,
  ): Observable<HttpResponse<StaffMemberResource[]>> {
    return this.http.get<StaffMemberResource[]>(
      this.propertyUrl(propertyId, 'staff-members'),
      { observe: 'response' },
    );
  }

  /** The most recent access events of the property; X-Total-Count has how many there are. */
  getAccessEvents(
    propertyId: number,
  ): Observable<HttpResponse<AccessEventResource[]>> {
    return this.http.get<AccessEventResource[]>(
      this.propertyUrl(propertyId, 'access-events'),
      {
        params: {
          page: 1,
          pageSize: AccessControlApiService.accessEventsPageSize,
        },
        observe: 'response',
      },
    );
  }
}

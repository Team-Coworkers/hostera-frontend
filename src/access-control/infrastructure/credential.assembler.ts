import { HttpResponse } from '@angular/common/http';
import { resourcesFromResponse } from '../../shared/infrastructure/resources-from-response';
import {
  Credential,
  CredentialAttributes,
} from '../domain/model/credential.entity';

/** Credential as the API answers it: operators are staff member ids and it carries its status now. */
export type CredentialResource = {
  [key in keyof CredentialAttributes]?:
    CredentialAttributes[key] | number | null;
} & { status?: string };

/** Maps credentials between the API and the workspace, which keeps the operators as text. */
export class CredentialAssembler {
  static toEntityFromResource(resource: CredentialResource): Credential {
    const { status: _status, ...attributes } = resource;
    void _status;
    return new Credential({
      ...attributes,
      bookingCode: resource.bookingCode ?? '',
      revocationNote: resource.revocationNote ?? '',
      issuedBy: resource.issuedBy == null ? null : String(resource.issuedBy),
      revokedBy: resource.revokedBy == null ? null : String(resource.revokedBy),
    } as Partial<CredentialAttributes>);
  }

  static toEntitiesFromResponse(response: HttpResponse<unknown>): Credential[] {
    return resourcesFromResponse<CredentialResource>(
      response,
      'credentials',
    ).map((resource) => this.toEntityFromResource(resource));
  }
}

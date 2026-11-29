import { HttpResponse } from '@angular/common/http';
import { resourcesFromResponse } from '../../shared/infrastructure/resources-from-response';
import { Payment, PaymentAttributes } from '../domain/model/payment.entity';

/** Payment as the API answers it: the operator is a staff member id. */
export type PaymentResource = {
  [key in keyof PaymentAttributes]?: PaymentAttributes[key] | number | null;
};

export class PaymentAssembler {
  static toEntityFromResource(resource: PaymentResource): Payment {
    return new Payment({
      ...resource,
      reference: resource.reference ?? '',
      recordedBy:
        resource.recordedBy == null ? '' : String(resource.recordedBy),
    } as Partial<PaymentAttributes>);
  }

  static toEntitiesFromResponse(response: HttpResponse<unknown>): Payment[] {
    return resourcesFromResponse<PaymentResource>(response, 'payments').map(
      (resource) => this.toEntityFromResource(resource),
    );
  }
}

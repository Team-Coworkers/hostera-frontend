import { HttpResponse } from '@angular/common/http';
import { resourcesFromResponse } from '../../shared/infrastructure/resources-from-response';
import { RatePlan, RatePlanAttributes } from '../domain/model/rate-plan.entity';

/** Resource payload of a rate plan, as exchanged with the API. */
/** The API exchanges a list of included services; the workspace sells one per rate plan. */
export type RatePlanResource = Partial<
  Omit<RatePlanAttributes, 'includedServices'>
> & {
  includedServices?: string[] | string;
  currency?: string;
};

/**
 * Maps rate plan resources into Rooms domain entities.
 */
export class RatePlanAssembler {
  /**
   * @param resource - Rate plan resource payload.
   * @returns Rate plan entity.
   */
  static toEntityFromResource(resource: RatePlanResource): RatePlan {
    const { includedServices, ...attributes } = resource;
    delete attributes.currency;
    return new RatePlan({
      ...attributes,
      cancellationPolicy: attributes.cancellationPolicy ?? '',
      includedServices: (Array.isArray(includedServices)
        ? includedServices[0]
        : includedServices) as RatePlanAttributes['includedServices'],
    });
  }

  /** @returns the request body of a rate plan, with its service as a list. */
  static toResourceFromEntity(ratePlan: RatePlan): object {
    return {
      ...ratePlan,
      includedServices: [ratePlan.includedServices],
      cancellationPolicy: ratePlan.refundable
        ? ratePlan.cancellationPolicy
        : null,
    };
  }

  /**
   * Parses rate plan resources from a response and maps them into entities.
   * @param response - HTTP response with rate plan resources.
   * @returns Rate plan entities.
   */
  static toEntitiesFromResponse(response: HttpResponse<unknown>): RatePlan[] {
    return resourcesFromResponse<RatePlanResource>(response, 'rate-plans').map(
      (resource) => this.toEntityFromResource(resource),
    );
  }
}

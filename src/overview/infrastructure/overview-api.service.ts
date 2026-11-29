import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import {
  PortfolioBookingResource,
  PortfolioRoomResource,
  PortfolioStatusPeriodResource,
} from './property-overview.assembler';

/** Responses with every property's rooms, bookings, and status periods. */
export type PortfolioResponses = [
  HttpResponse<PortfolioRoomResource[]>,
  HttpResponse<PortfolioBookingResource[]>,
  HttpResponse<PortfolioStatusPeriodResource[]>,
];

/**
 * Infrastructure gateway for the Overview bounded context: it reads the rooms, bookings,
 * and status periods of every property, without writing any resource.
 */
/**
 * Infrastructure gateway of the portfolio overview. The platform keeps rooms, bookings and status
 * periods under each property, so the overview reads them for every property that the signed-in
 * user can reach and joins them.
 */
@Injectable({ providedIn: 'root' })
export class OverviewApiService extends BaseApiService {
  private readonly propertiesUrl = `${this.baseUrl}${environment.propertiesEndpointPath}`;

  private collection<T>(
    propertyIds: number[],
    collection: string,
  ): Observable<HttpResponse<T[]>> {
    if (!propertyIds.length)
      return of(new HttpResponse<T[]>({ body: [], status: 200 }));
    return forkJoin(
      propertyIds.map((propertyId) =>
        this.http.get<T[]>(
          `${this.propertiesUrl}/${propertyId}/${collection}`,
          { observe: 'response' },
        ),
      ),
    ).pipe(
      map(
        (responses) =>
          new HttpResponse<T[]>({
            body: responses.flatMap((response) => response.body ?? []),
            status: 200,
          }),
      ),
    );
  }

  getPortfolio(): Observable<PortfolioResponses> {
    return this.http.get<{ id: number }[]>(this.propertiesUrl).pipe(
      switchMap((properties) => {
        const propertyIds = properties.map((property) => property.id);
        return forkJoin([
          this.collection<PortfolioRoomResource>(propertyIds, 'rooms'),
          this.collection<PortfolioBookingResource>(propertyIds, 'bookings'),
          this.collection<PortfolioStatusPeriodResource>(
            propertyIds,
            'status-periods',
          ),
        ]);
      }),
    );
  }
}

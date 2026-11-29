import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import { DailyRateResource } from './daily-rate.assembler';
import { PropertyResource } from './property.assembler';
import { RatePlanResource } from './rate-plan.assembler';
import { RoomAssignmentBookingResource } from './room-assignment.assembler';
import { RoomTypeResource } from './room-type.assembler';
import { RoomResource } from './room.assembler';
import { StatusPeriodResource } from './status-period.assembler';

type Identified = { id: number | null };
type PropertyScoped = { propertyId: number | null };

/**
 * Infrastructure gateway for the Rooms bounded context. The collections of a property live under
 * `/properties/{propertyId}/...`, and each resource has its own route by id. Status periods and
 * daily rates change over a range of days with one request, and the platform trims, splits or
 * removes the existing ones.
 */
@Injectable({ providedIn: 'root' })
export class RoomsApiService extends BaseApiService {
  private readonly propertiesUrl = `${this.baseUrl}${environment.propertiesEndpointPath}`;

  private propertyUrl(propertyId: number | null, collection: string): string {
    return `${this.propertiesUrl}/${propertyId}/${collection}`;
  }

  private byIdUrl(path: string, id: number | null): string {
    return `${this.baseUrl}${path}/${id}`;
  }

  getProperties(): Observable<HttpResponse<PropertyResource[]>> {
    return this.http.get<PropertyResource[]>(this.propertiesUrl, {
      observe: 'response',
    });
  }

  getRoomTypes(
    propertyId: number,
  ): Observable<HttpResponse<RoomTypeResource[]>> {
    return this.http.get<RoomTypeResource[]>(
      this.propertyUrl(propertyId, 'room-types'),
      { observe: 'response' },
    );
  }

  createRoomType(
    resource: PropertyScoped,
  ): Observable<HttpResponse<RoomTypeResource>> {
    return this.http.post<RoomTypeResource>(
      this.propertyUrl(resource.propertyId, 'room-types'),
      resource,
      { observe: 'response' },
    );
  }

  updateRoomType(
    resource: Identified,
  ): Observable<HttpResponse<RoomTypeResource>> {
    return this.http.put<RoomTypeResource>(
      this.byIdUrl(environment.roomTypesEndpointPath, resource.id),
      resource,
      { observe: 'response' },
    );
  }

  deleteRoomType(id: number): Observable<HttpResponse<unknown>> {
    return this.http.delete(
      this.byIdUrl(environment.roomTypesEndpointPath, id),
      { observe: 'response' },
    );
  }

  getRooms(propertyId: number): Observable<HttpResponse<RoomResource[]>> {
    return this.http.get<RoomResource[]>(
      this.propertyUrl(propertyId, 'rooms'),
      { observe: 'response' },
    );
  }

  createRoom(resource: PropertyScoped): Observable<HttpResponse<RoomResource>> {
    return this.http.post<RoomResource>(
      this.propertyUrl(resource.propertyId, 'rooms'),
      resource,
      { observe: 'response' },
    );
  }

  updateRoom(resource: Identified): Observable<HttpResponse<RoomResource>> {
    return this.http.put<RoomResource>(
      this.byIdUrl(environment.roomsEndpointPath, resource.id),
      resource,
      { observe: 'response' },
    );
  }

  getStatusPeriods(
    propertyId: number,
  ): Observable<HttpResponse<StatusPeriodResource[]>> {
    return this.http.get<StatusPeriodResource[]>(
      this.propertyUrl(propertyId, 'status-periods'),
      { observe: 'response' },
    );
  }

  /** Sets the status of a room from the start to the end date; `available` clears those days. */
  setRoomStatus(
    roomId: number,
    resource: {
      status: string;
      startDate: string;
      endDate: string;
      reason: string;
    },
  ): Observable<HttpResponse<StatusPeriodResource[]>> {
    return this.http.put<StatusPeriodResource[]>(
      `${this.byIdUrl(environment.roomsEndpointPath, roomId)}/status`,
      resource,
      {
        observe: 'response',
      },
    );
  }

  /** Bookings of the property, read to show which nights each room is held. */
  getRoomAssignments(
    propertyId: number,
  ): Observable<HttpResponse<RoomAssignmentBookingResource[]>> {
    return this.http.get<RoomAssignmentBookingResource[]>(
      this.propertyUrl(propertyId, 'bookings'),
      { observe: 'response' },
    );
  }

  getRatePlans(
    propertyId: number,
  ): Observable<HttpResponse<RatePlanResource[]>> {
    return this.http.get<RatePlanResource[]>(
      this.propertyUrl(propertyId, 'rate-plans'),
      { observe: 'response' },
    );
  }

  createRatePlan(
    resource: PropertyScoped,
  ): Observable<HttpResponse<RatePlanResource>> {
    return this.http.post<RatePlanResource>(
      this.propertyUrl(resource.propertyId, 'rate-plans'),
      resource,
      { observe: 'response' },
    );
  }

  updateRatePlan(
    resource: Identified,
  ): Observable<HttpResponse<RatePlanResource>> {
    return this.http.put<RatePlanResource>(
      this.byIdUrl(environment.ratePlansEndpointPath, resource.id),
      resource,
      { observe: 'response' },
    );
  }

  getDailyRates(
    propertyId: number,
  ): Observable<HttpResponse<DailyRateResource[]>> {
    return this.http.get<DailyRateResource[]>(
      this.propertyUrl(propertyId, 'daily-rates'),
      { observe: 'response' },
    );
  }

  /** Prices the nights of a range for a room type; without an amount they cost the base rate again. */
  setDailyRates(
    ratePlanId: number,
    resource: {
      roomTypeId: number;
      startDate: string;
      endDate: string;
      amount: number | null;
    },
  ): Observable<HttpResponse<DailyRateResource[]>> {
    return this.http.put<DailyRateResource[]>(
      `${this.byIdUrl(environment.ratePlansEndpointPath, ratePlanId)}/daily-rates`,
      resource,
      {
        observe: 'response',
      },
    );
  }
}

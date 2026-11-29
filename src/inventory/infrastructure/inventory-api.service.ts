import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import { InventoryItemResource } from './inventory-item.assembler';
import { PropertyResource } from './property.assembler';
import { StorageLocationResource } from './storage-location.assembler';

/** Request to move stock of an item between two storage locations. */
export interface StockTransferRequest {
  inventoryItemId: number;
  fromLocationId: number;
  toLocationId: number;
  quantity: number;
  note: string;
  operator: string;
}

/** Stock transfer recorded by the RESTful API. */
export interface StockTransferResource extends StockTransferRequest {
  id: number;
  propertyId: number;
  reference: string;
  inventoryItemName: string;
  fromLocationName: string;
  toLocationName: string;
  unit: string;
  transferredAt: string;
}

/**
 * Infrastructure gateway for Inventory bounded-context endpoints.
 */
@Injectable({ providedIn: 'root' })
export class InventoryApiService extends BaseApiService {
  private readonly propertiesEndpoint = this.createEndpoint<PropertyResource>(
    environment.propertiesEndpointPath,
  );
  private readonly inventoryItemsEndpoint =
    this.createEndpoint<InventoryItemResource>(
      environment.inventoryItemsEndpointPath,
    );
  private readonly storageLocationsEndpoint =
    this.createEndpoint<StorageLocationResource>(
      environment.storageLocationsEndpointPath,
    );

  /** Fetches all properties. */
  getProperties(): Observable<HttpResponse<PropertyResource[]>> {
    return this.propertiesEndpoint.getAll();
  }

  /** @param propertyId - The ID of the property whose inventory items are fetched. */
  getInventoryItems(
    propertyId: number,
  ): Observable<HttpResponse<InventoryItemResource[]>> {
    return this.inventoryItemsEndpoint.getAll({ propertyId });
  }

  /** @param id - The ID of the inventory item to fetch. */
  getInventoryItem(
    id: number,
  ): Observable<HttpResponse<InventoryItemResource>> {
    return this.inventoryItemsEndpoint.getById(id);
  }

  /**
   * Moves stock of an item between two storage locations of a property, in one request.
   * @param propertyId - Property whose storage locations are involved.
   * @param resource - Item, origin, destination, quantity, note, and operator of the transfer.
   */
  transferStock(
    propertyId: number,
    resource: StockTransferRequest,
  ): Observable<HttpResponse<StockTransferResource>> {
    return this.http.post<StockTransferResource>(
      `${this.baseUrl}${environment.propertiesEndpointPath}/${propertyId}/stock-transfers`,
      resource,
      { observe: 'response' },
    );
  }

  /** @param resource - Inventory item resource payload. */
  createInventoryItem(
    resource: object,
  ): Observable<HttpResponse<InventoryItemResource>> {
    return this.inventoryItemsEndpoint.create(resource);
  }

  /** @param resource - Inventory item resource payload (must include id). */
  updateInventoryItem(resource: {
    id: number | null;
  }): Observable<HttpResponse<InventoryItemResource>> {
    return this.inventoryItemsEndpoint.update(resource.id!, resource);
  }

  /** @param propertyId - The ID of the property whose storage locations are fetched. */
  getStorageLocations(
    propertyId: number,
  ): Observable<HttpResponse<StorageLocationResource[]>> {
    return this.storageLocationsEndpoint.getAll({ propertyId });
  }

  /** @param resource - Storage location resource payload. */
  createStorageLocation(
    resource: object,
  ): Observable<HttpResponse<StorageLocationResource>> {
    return this.storageLocationsEndpoint.create(resource);
  }

  /** @param resource - Storage location resource payload (must include id). */
  updateStorageLocation(resource: {
    id: number | null;
  }): Observable<HttpResponse<StorageLocationResource>> {
    return this.storageLocationsEndpoint.update(resource.id!, resource);
  }

  /** @param id - The ID of the storage location to delete. */
  deleteStorageLocation(id: number): Observable<HttpResponse<unknown>> {
    return this.storageLocationsEndpoint.delete(id);
  }
}

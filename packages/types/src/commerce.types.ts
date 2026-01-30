/**
 * Commerce Types
 * Products, Events, Registrations
 */

// ============================================================
// Event Data
// ============================================================

export interface EventData {
    id: string;
    postId: string;
    startDate: string;
    endDate: string | null;
    allDay: boolean;
    timezone: string;
    recurrenceRule: string | null;
    locationType: 'virtual' | 'physical' | 'hybrid';
    locationName: string | null;
    locationAddress: string | null;
    locationCity: string | null;
    locationState: string | null;
    locationCountry: string | null;
    locationPostalCode: string | null;
    locationLat: number | null;
    locationLng: number | null;
    locationUrl: string | null;
    registrationRequired: boolean;
    registrationUrl: string | null;
    registrationDeadline: string | null;
    capacity: number | null;
    registeredCount: number;
    waitlistEnabled: boolean;
    isPaid: boolean;
    priceMin: number | null;
    priceMax: number | null;
    currency: string;
    ticketTypes: EventTicketType[];
    organizerName: string | null;
    organizerEmail: string | null;
    organizerPhone: string | null;
    organizerUrl: string | null;
    externalEventId: string | null;
    externalSource: string | null;
    icalUid: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface EventTicketType {
    id: string;
    name: string;
    description?: string;
    price: number;
    currency: string;
    quantity?: number;
    soldCount: number;
    salesStart?: string;
    salesEnd?: string;
}

export interface EventRegistration {
    id: string;
    eventPostId: string;
    userId: string | null;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    ticketTypeId: string | null;
    ticketPrice: number | null;
    quantity: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'attended' | 'no_show';
    checkInAt: string | null;
    paymentStatus: 'unpaid' | 'pending' | 'paid' | 'refunded' | 'failed';
    paymentId: string | null;
    paymentMethod: string | null;
    customFields: Record<string, unknown>;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

// ============================================================
// Product Data
// ============================================================

export interface ProductData {
    id: string;
    postId: string;
    price: number | null;
    salePrice: number | null;
    costPrice: number | null;
    currency: string;
    priceDisplay: string | null;
    taxClass: string;
    taxStatus: 'taxable' | 'shipping' | 'none';
    sku: string | null;
    barcode: string | null;
    manageStock: boolean;
    stockQuantity: number;
    stockStatus: 'instock' | 'outofstock' | 'onbackorder' | 'preorder';
    backordersAllowed: boolean;
    lowStockThreshold: number;
    productType: 'simple' | 'variable' | 'grouped' | 'virtual' | 'downloadable' | 'service' | 'subscription';
    virtual: boolean;
    downloadable: boolean;
    weight: number | null;
    weightUnit: string;
    length: number | null;
    width: number | null;
    height: number | null;
    dimensionUnit: string;
    shippingClass: string | null;
    subscriptionPeriod: string | null;
    subscriptionInterval: number;
    subscriptionTrialPeriod: string | null;
    subscriptionTrialLength: number | null;
    downloadLimit: number;
    downloadExpiry: number;
    downloadFiles: ProductDownloadFile[];
    externalUrl: string | null;
    buttonText: string | null;
    reviewsAllowed: boolean;
    averageRating: number;
    reviewCount: number;
    totalSales: number;
    createdAt: string;
    updatedAt: string;
}

export interface ProductDownloadFile {
    id: string;
    name: string;
    url: string;
}

export interface ProductAttribute {
    id: string;
    slug: string;
    name: string;
    type: 'select' | 'color' | 'button' | 'text' | 'number';
    options: ProductAttributeOption[];
    visible: boolean;
    filterable: boolean;
    searchable: boolean;
    comparable: boolean;
    sortOrder: number;
}

export interface ProductAttributeOption {
    value: string;
    label: string;
    color?: string;
}

export interface EventTemplate {
    title: string;
    description: string;
    duration: number;
    recurring?: string;
    locationType: 'virtual' | 'physical' | 'hybrid';
}

export interface ProductTemplate {
    title: string;
    description: string;
    priceRange: { min: number; max: number };
    category: string;
}

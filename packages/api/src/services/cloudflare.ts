/**
 * ZIRO CMS - Cloudflare for SaaS Service
 * 
 * Manages custom hostnames for tenant custom domains.
 * Uses Cloudflare for SaaS (SSL for SaaS) API.
 * 
 * @see https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/
 */

export interface CustomHostnameResult {
    id: string;
    hostname: string;
    status: 'pending' | 'active' | 'pending_deletion' | 'deleted';
    ssl: {
        status: string;
        validation_errors?: { message: string }[];
    };
    verification_errors?: { message: string }[];
    ownership_verification?: {
        type: string;
        name: string;
        value: string;
    };
    created_at: string;
}

export interface CloudflareApiError {
    code: number;
    message: string;
}

export interface CloudflareApiResponse<T> {
    success: boolean;
    errors: CloudflareApiError[];
    messages: string[];
    result: T;
}

/**
 * Cloudflare for SaaS Service
 * Manages custom hostnames for tenant domains
 */
export class CloudflareService {
    private apiToken: string;
    private zoneId: string;
    private baseUrl = 'https://api.cloudflare.com/client/v4';

    constructor(apiToken: string, zoneId: string) {
        this.apiToken = apiToken;
        this.zoneId = zoneId;
    }

    /**
     * Create a custom hostname for a tenant's domain
     */
    async createCustomHostname(
        hostname: string,
        originServer?: string
    ): Promise<{ success: boolean; data?: CustomHostnameResult; error?: string }> {
        try {
            const response = await fetch(
                `${this.baseUrl}/zones/${this.zoneId}/custom_hostnames`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        hostname,
                        ssl: {
                            method: 'http',
                            type: 'dv',
                            wildcard: false,
                        },
                        custom_origin_server: originServer,
                    }),
                }
            );

            const data = await response.json() as CloudflareApiResponse<CustomHostnameResult>;

            if (!data.success) {
                const errorMessage = data.errors?.[0]?.message || 'Failed to create custom hostname';
                return { success: false, error: errorMessage };
            }

            return { success: true, data: data.result };
        } catch (error) {
            console.error('Cloudflare API error:', error);
            return { success: false, error: 'Failed to connect to Cloudflare API' };
        }
    }

    /**
     * Get custom hostname status
     */
    async getCustomHostname(
        hostnameId: string
    ): Promise<{ success: boolean; data?: CustomHostnameResult; error?: string }> {
        try {
            const response = await fetch(
                `${this.baseUrl}/zones/${this.zoneId}/custom_hostnames/${hostnameId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                    },
                }
            );

            const data = await response.json() as CloudflareApiResponse<CustomHostnameResult>;

            if (!data.success) {
                return { success: false, error: data.errors?.[0]?.message || 'Unknown error' };
            }

            return { success: true, data: data.result };
        } catch (error) {
            console.error('Cloudflare API error:', error);
            return { success: false, error: 'Failed to connect to Cloudflare API' };
        }
    }

    /**
     * List custom hostnames (to find by hostname)
     */
    async findByHostname(
        hostname: string
    ): Promise<{ success: boolean; data?: CustomHostnameResult; error?: string }> {
        try {
            const response = await fetch(
                `${this.baseUrl}/zones/${this.zoneId}/custom_hostnames?hostname=${encodeURIComponent(hostname)}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                    },
                }
            );

            const data = await response.json() as CloudflareApiResponse<CustomHostnameResult[]>;

            if (!data.success) {
                return { success: false, error: data.errors?.[0]?.message || 'Unknown error' };
            }

            const found = data.result?.[0];
            if (!found) {
                return { success: false, error: 'Hostname not found' };
            }

            return { success: true, data: found };
        } catch (error) {
            console.error('Cloudflare API error:', error);
            return { success: false, error: 'Failed to connect to Cloudflare API' };
        }
    }

    /**
     * Delete a custom hostname
     */
    async deleteCustomHostname(
        hostnameId: string
    ): Promise<{ success: boolean; error?: string }> {
        try {
            const response = await fetch(
                `${this.baseUrl}/zones/${this.zoneId}/custom_hostnames/${hostnameId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                    },
                }
            );

            const data = await response.json() as CloudflareApiResponse<{ id: string }>;

            if (!data.success) {
                return { success: false, error: data.errors?.[0]?.message || 'Unknown error' };
            }

            return { success: true };
        } catch (error) {
            console.error('Cloudflare API error:', error);
            return { success: false, error: 'Failed to connect to Cloudflare API' };
        }
    }

    /**
     * Get CNAME target for custom domains
     * Customers should point their domain to this target
     */
    getCnameTarget(): string {
        return 'customers.ziro.click';
    }

    /**
     * Get verification instructions for customer
     */
    getVerificationInstructions(hostname: string): {
        type: string;
        host: string;
        value: string;
        instructions: string;
    } {
        return {
            type: 'CNAME',
            host: hostname,
            value: this.getCnameTarget(),
            instructions: `Add a CNAME record pointing ${hostname} to ${this.getCnameTarget()}`,
        };
    }
}

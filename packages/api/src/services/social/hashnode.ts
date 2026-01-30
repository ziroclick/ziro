/**
 * ZIRO Social - Hashnode Service
 * GraphQL API with Personal Access Token
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

export class HashnodeService extends BasePlatformService {
    readonly platform = 'hashnode' as const;
    readonly name = 'Hashnode';
    readonly maxLength = 100000;

    private readonly apiBase = 'https://gql.hashnode.com';

    async getAuthUrl(): Promise<null> {
        return null;
    }

    async handleCallback(): Promise<never> {
        throw new Error('Hashnode uses personal access tokens, not OAuth');
    }

    async connectWithCredentials(credentials: ConnectCredentials): Promise<SocialAccount> {
        const { apiKey, publicationId } = credentials;

        if (!apiKey) {
            throw new Error('Personal access token is required');
        }

        // Verify token with GraphQL
        const response = await fetch(this.apiBase, {
            method: 'POST',
            headers: {
                'Authorization': apiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: `query { me { id username name } }`,
            }),
        });

        if (!response.ok) {
            throw new Error('Invalid access token');
        }

        const result = await response.json() as { data?: { me: { id: string; username: string; name: string } } };

        if (!result.data?.me) {
            throw new Error('Invalid access token');
        }

        const userData = result.data.me;

        // Store token + publicationId as JSON
        const tokenData = JSON.stringify({ token: apiKey, publicationId: publicationId || null });

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: userData.id,
            platformUsername: `@${userData.username}`,
            accessToken: tokenData,
        });
    }

    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            const tokenData = JSON.parse(account.accessToken) as { token: string; publicationId?: string };

            if (!tokenData.publicationId) {
                return {
                    success: false,
                    platform: this.platform,
                    error: 'Publication ID required for Hashnode',
                };
            }

            const lines = content.split('\n');
            const title = lines[0]?.substring(0, 100) || 'Untitled';
            const body = lines.slice(1).join('\n') || content;

            const response = await fetch(this.apiBase, {
                method: 'POST',
                headers: {
                    'Authorization': tokenData.token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
            mutation PublishPost($input: PublishPostInput!) {
              publishPost(input: $input) {
                post { id url }
              }
            }
          `,
                    variables: {
                        input: {
                            title,
                            contentMarkdown: body,
                            publicationId: tokenData.publicationId,
                        },
                    },
                }),
            });

            const result = await response.json() as {
                data?: { publishPost: { post: { id: string; url: string } } };
                errors?: Array<{ message: string }>;
            };

            if (result.errors?.length) {
                return {
                    success: false,
                    platform: this.platform,
                    error: result.errors?.[0]?.message || 'Unknown error',
                };
            }

            const post = result.data?.publishPost.post;

            return {
                success: true,
                platform: this.platform,
                ...(post?.id && { postId: post.id }),
                ...(post?.url && { postUrl: post.url }),
            };
        } catch (error) {
            return {
                success: false,
                platform: this.platform,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
}

// Types for server.mjs. Do not edit: updates replace this file.
export interface BlogPanelOptions<C = any> {
  brand: string;
  key: string | undefined;
  basePath: string;
  authorize: (request: Request, context?: C) => unknown;
  dashboard?: string;
}
export interface BlogPanel<C = any> { fetch(request: Request, context?: C): Promise<Response> }
export function createBlogPanel<C = any>(options: BlogPanelOptions<C>): BlogPanel<C>;

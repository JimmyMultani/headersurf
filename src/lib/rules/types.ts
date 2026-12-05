/**
 * Structural subset of the `declarativeNetRequest` rule types this extension
 * produces. Kept as plain string unions (rather than the browser typings'
 * enums) so the compiler stays a pure, browser-free module.
 */

export type HeaderOperation = 'set' | 'append' | 'remove';

export interface ModifyHeaderInfo {
  header: string;
  operation: HeaderOperation;
  value?: string;
}

/** Resource types supported by both Chrome and Firefox. */
export type ResourceType =
  | 'main_frame'
  | 'sub_frame'
  | 'stylesheet'
  | 'script'
  | 'image'
  | 'font'
  | 'object'
  | 'xmlhttprequest'
  | 'ping'
  | 'csp_report'
  | 'media'
  | 'websocket'
  | 'other';

export interface DnrRule {
  id: number;
  priority: number;
  action:
    | {
        type: 'modifyHeaders';
        requestHeaders?: ModifyHeaderInfo[];
        responseHeaders?: ModifyHeaderInfo[];
      }
    | { type: 'allow' };
  condition: {
    resourceTypes: ResourceType[];
    /** Wildcard pattern matched anywhere in the URL. */
    urlFilter?: string;
    /** RE2 regular expression matched against the URL. */
    regexFilter?: string;
  };
}

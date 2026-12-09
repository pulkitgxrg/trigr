export type ActionContext = {
  data: unknown;
  field: (key: string) => string;
  fill: (template: string) => string;
  text: (key: string) => string;
  secret: (key: string) => Promise<string>;
};

export type ActionResult = { summary: string; stop?: boolean; output?: string };

export type ActionHandler = (ctx: ActionContext) => Promise<ActionResult>;

export interface CustomField {
  id: number;
  model: "agent" | "client" | "site";
  name: string;
  type: string;
  required: boolean;
  allow_agent_write?: boolean;
  default_value: string | boolean | number | string[];
}

export interface CustomFieldValue {
  [x: string]: string | boolean | number | string[];
}

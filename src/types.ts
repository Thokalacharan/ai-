export interface Actor {
  role: string;
  description: string;
}

export interface IntentSpec {
  projectName: string;
  primaryGoal: string;
  actors: Actor[];
  features: string[];
  integrations: {
    auth: boolean;
    database: string;
    payments: string;
    notifications: string;
  };
}

export interface UIComponent {
  type: string;
  title: string;
  props: Record<string, any>;
}

export interface ScreenSpec {
  id: string;
  name: string;
  route: string;
  roleAccess: string[];
  components: UIComponent[];
}

export interface APISpec {
  path: string;
  method: string;
  desc: string;
}

export interface DependencySpec {
  name: string;
  version: string;
  reason: string;
}

export interface ArchitectureSpec {
  screens: ScreenSpec[];
  apis: APISpec[];
  dependencies: DependencySpec[];
}

export interface FieldSpec {
  name: string;
  type: string;
  constraints: string[];
}

export interface TableSpec {
  name: string;
  primaryKey: string;
  fields: FieldSpec[];
}

export interface RelationSpec {
  from: string;
  to: string;
  relationType: string;
  cascade: string;
}

export interface SchemaSpec {
  tables: TableSpec[];
  relations: RelationSpec[];
}

export interface ValidationLog {
  type: "info" | "warning" | "error";
  text: string;
}

export interface ValidationSpec {
  status: "PASS" | "FAIL";
  logs: ValidationLog[];
}

export interface SimulationContact {
  id: string;
  name: string;
  company: string;
  email: string;
  stage: string;
  revenue_potential: number;
}

export interface SimulationInvoice {
  id: string;
  client: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  date: string;
}

export interface SimulationSpec {
  contacts: SimulationContact[];
  pipelineStats: {
    leadCount: number;
    demoScheduled: number;
    proposalSent: number;
    contractSigned: number;
    totalPipelineRevenue: number;
  };
  invoices: SimulationInvoice[];
}

export interface CompiledSpec {
  intent: IntentSpec;
  architecture: ArchitectureSpec;
  schema: SchemaSpec;
  validation: ValidationSpec;
  simulation: SimulationSpec;
}

export interface CompilationResult {
  success: boolean;
  isSimulated: boolean;
  latencyMs: number;
  tokenEstimate: number;
  result: CompiledSpec;
}

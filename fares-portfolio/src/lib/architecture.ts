export type LayerId = "api" | "infrastructure" | "application" | "domain";

export interface ArchitectureLayer {
  id: LayerId;
  name: string;
  summary: string;
  tech: string;
}

/** Outermost first: the order a request crosses them. */
export const architectureLayers: ArchitectureLayer[] = [
  {
    id: "api",
    name: "API",
    summary: "Requests arrive here and get authenticated, rate limited and routed.",
    tech: "ASP.NET Core · JWT · Rate limiting",
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    summary: "Databases, caches and queues, kept replaceable behind interfaces.",
    tech: "EF Core · SQL Server · Redis · RabbitMQ",
  },
  {
    id: "application",
    name: "Application",
    summary: "One handler for each thing the system can do.",
    tech: "CQRS · MediatR · AutoMapper",
  },
  {
    id: "domain",
    name: "Domain",
    summary: "The business rules. They depend on nothing outside this core.",
    tech: "C# · DDD · SOLID",
  },
];

export type SystemNodeId =
  | "client"
  | "gateway"
  | "identity"
  | "catalog"
  | "basket"
  | "discount"
  | "bus"
  | "ordering"
  | "mongo"
  | "redis"
  | "postgres"
  | "orderingSql";

export interface SystemNode {
  id: SystemNodeId;
  kind: "client" | "gateway" | "service" | "bus" | "store";
  label: string;
  detail?: string;
  position: [number, number, number];
}

const DATA_DECK = -2.1;

export const systemNodes: SystemNode[] = [
  { id: "client", kind: "client", label: "Client", position: [-5.4, 0, 0.6] },
  { id: "gateway", kind: "gateway", label: "Ocelot", detail: "gateway", position: [-2.9, 0, 0.6] },
  { id: "identity", kind: "service", label: "Identity", detail: "Duende", position: [-3.4, 0, -2.8] },
  { id: "catalog", kind: "service", label: "Catalog", position: [-0.2, 0, -2.4] },
  { id: "basket", kind: "service", label: "Basket", detail: "v1 / v2", position: [0.2, 0, 0.6] },
  { id: "discount", kind: "service", label: "Discount", detail: "gRPC", position: [0.2, 0, 3.4] },
  { id: "bus", kind: "bus", label: "RabbitMQ", position: [2.9, 0, 0.6] },
  { id: "ordering", kind: "service", label: "Ordering", detail: "CQRS", position: [5.2, 0, 0.6] },
  { id: "mongo", kind: "store", label: "MongoDB", position: [-0.2, DATA_DECK, -2.4] },
  { id: "redis", kind: "store", label: "Redis", position: [0.2, DATA_DECK, 0.6] },
  { id: "postgres", kind: "store", label: "PostgreSQL", position: [0.2, DATA_DECK, 3.4] },
  { id: "orderingSql", kind: "store", label: "SQL Server", position: [5.2, DATA_DECK, 0.6] },
];

export const systemLinks: [SystemNodeId, SystemNodeId][] = [
  ["client", "gateway"],
  ["client", "identity"],
  ["gateway", "catalog"],
  ["gateway", "basket"],
  ["basket", "discount"],
  ["basket", "bus"],
  ["bus", "ordering"],
  ["catalog", "mongo"],
  ["basket", "redis"],
  ["discount", "postgres"],
  ["ordering", "orderingSql"],
];

export interface FlowStep {
  from: SystemNodeId;
  to: SystemNodeId;
  via: string;
  text: string;
}

export interface SystemFlow {
  id: string;
  label: string;
  steps: FlowStep[];
}

export const systemFlows: SystemFlow[] = [
  {
    id: "checkout",
    label: "Check out",
    steps: [
      { from: "client", to: "gateway", via: "HTTP", text: "The request reaches the Ocelot gateway." },
      { from: "gateway", to: "basket", via: "HTTP", text: "Ocelot routes it to Basket, v1 or v2." },
      { from: "basket", to: "bus", via: "Event", text: "Basket publishes BasketCheckoutEvent to RabbitMQ." },
      { from: "bus", to: "ordering", via: "Event", text: "Ordering consumes the event when it is ready." },
      { from: "ordering", to: "orderingSql", via: "SQL", text: "The order is written to SQL Server." },
    ],
  },
  {
    id: "basket",
    label: "Add to basket",
    steps: [
      { from: "client", to: "gateway", via: "HTTP", text: "The request reaches the Ocelot gateway." },
      { from: "gateway", to: "basket", via: "HTTP", text: "Ocelot routes it to Basket." },
      { from: "basket", to: "discount", via: "gRPC", text: "Basket asks Discount for the current coupon." },
      { from: "discount", to: "postgres", via: "SQL", text: "Discount looks it up in PostgreSQL." },
      { from: "discount", to: "basket", via: "gRPC", text: "The answer comes back on the same call." },
      { from: "basket", to: "redis", via: "Cache", text: "The priced basket is saved in Redis." },
    ],
  },
  {
    id: "browse",
    label: "Browse",
    steps: [
      { from: "client", to: "gateway", via: "HTTP", text: "The request reaches the Ocelot gateway." },
      { from: "gateway", to: "catalog", via: "HTTP", text: "Ocelot routes it to Catalog." },
      { from: "catalog", to: "mongo", via: "Query", text: "Catalog reads the products from MongoDB." },
      { from: "catalog", to: "gateway", via: "HTTP", text: "The list goes back through the gateway." },
      { from: "gateway", to: "client", via: "HTTP", text: "The client has its products." },
    ],
  },
  {
    id: "sign-in",
    label: "Sign in",
    steps: [
      { from: "client", to: "identity", via: "OAuth2", text: "The client asks IdentityServer for a token." },
      { from: "identity", to: "client", via: "JWT", text: "A signed token comes back." },
      { from: "client", to: "gateway", via: "HTTP", text: "The checkout request carries it to the Ocelot gateway." },
      { from: "gateway", to: "basket", via: "HTTP", text: "Ocelot checks the token, then lets the request through to Basket." },
    ],
  },
];

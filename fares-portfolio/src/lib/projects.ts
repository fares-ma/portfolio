export interface ProjectItem {
  id: string;
  category: "microservices" | "api" | "mvc" | "fullstack";
  title: string;
  /** Technologies, separated by " · ". */
  techString: string;
  description: string;
  image: string;
  tags: string[];
  /** Shown in the project's details window; a project without them has no window. */
  details?: { problem: string; solution: string[] };
  links: { text: string; url: string }[];
}

export const projects: ProjectItem[] = [
  {
    id: "ies",
    category: "fullstack",
    title: "Intelligent Employment System (IES)",
    techString: "ASP.NET Core · Clean Architecture · Angular 17 · EF Core · SQL Server · SignalR · Python (FastAPI) · JWT",
    description:
      "AI-powered recruitment platform (Graduation Project). Led the backend in a 7-member team, designing the data layer and 80+ API endpoints with Clean Architecture, and integrated a Python FastAPI microservice for AI-driven resume scoring and interview evaluation.",
    image: "/images/project_ies.webp",
    tags: ["ASP.NET Core", "FastAPI", "2026"],
    details: {
      problem:
        "Recruiters read every application by hand, and candidates apply without knowing how well their resume fits the job.",
      solution: [
        "One platform for candidates, recruiters and companies, covering job posts, applications, assessments, interviews and dashboards.",
        "A Python FastAPI service scores each resume against the job in the background and sends the result to a webhook. If the call never arrives, a background service collects the score itself.",
        "Applications move from review to assessment to interview. Assessments are timed, and choice questions are marked automatically.",
        "SignalR pushes notifications and messages live, and companies bring in their recruiters with invite codes.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Intelligent_Employment_System" },
      { text: "Live Demo", url: "http://ies.runasp.net/" },
      { text: "Demo Video", url: "https://drive.google.com/file/d/165EpkJJ71wBCNGEW0z68YcBueoEsuzwU/view" },
    ],
  },
  {
    id: "ecommerce-microservices",
    category: "microservices",
    title: "E-Commerce Microservices Platform",
    techString: ".NET Aspire · Clean Arch · DDD · CQRS (MediatR) · gRPC · RabbitMQ · MassTransit · Ocelot · Duende IdentityServer · MongoDB · PostgreSQL · Redis · SQL Server · ELK · OpenTelemetry · Docker",
    description:
      "Distributed, event-driven e-commerce backend with 5 independently deployable microservices (Catalog, Basket, Discount, Ordering, Identity), sync gRPC discount lookups, async RabbitMQ/MassTransit checkout, side-by-side API v1/v2 versioning, and centralized observability via Serilog, OpenTelemetry, and ELK.",
    image: "/images/project_microservices.svg",
    tags: [".NET Aspire", "CQRS / gRPC", "2026"],
    details: {
      problem:
        "In a monolith, a spike on the cart can take ordering down with it, and one database has to fit every shape of data.",
      solution: [
        "Five services deploy on their own, each with the storage that suits it: MongoDB for the catalog, Redis for baskets, PostgreSQL for discounts and SQL Server for orders.",
        "Basket asks Discount for prices over gRPC. Checkout publishes an event through RabbitMQ and returns straight away, and Ordering picks it up when it is ready.",
        "Calls between services go through retries, timeouts and a circuit breaker, behind an Ocelot gateway with Duende IdentityServer tokens.",
        "Logs go to Elasticsearch and Kibana, traces to the Aspire dashboard, and one command starts the whole system.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/E-CommerceMicroService" },
    ],
  },
  {
    id: "fares-store-api",
    category: "api",
    title: "Fares Store API — E-Commerce Backend",
    techString: ".NET 10 · ASP.NET Core Web API · EF Core · Redis · JWT · Clean Architecture · Stripe · AutoMapper",
    description:
      "Production-deployed e-commerce RESTful API with Stripe payment integration, JWT authentication, and dynamic product filtering/pagination. Uses Redis for basket management and response caching.",
    image: "/images/project_fares_store.webp",
    tags: [".NET 10", "Redis · Stripe", "2025"],
    details: {
      problem:
        "A storefront needs one dependable backend for its catalog, baskets, orders and payments, and it has to stay quick while shoppers browse and filter.",
      solution: [
        "Products come filtered, sorted and paginated, so a client only asks for the page it shows.",
        "Redis holds the baskets and caches responses, so repeated reads skip the database.",
        "Stripe payment intents, delivery methods and orders cover checkout, with JWT accounts and saved addresses.",
        "API, services, domain and persistence are separate layers, with errors handled in one place and a health endpoint.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Store.Fares" },
      { text: "Swagger UI", url: "http://faresstore.runasp.net/swagger/index.html" },
    ],
  },
  {
    id: "articles-api",
    category: "api",
    title: "Articles Management API",
    techString: ".NET 10 · ASP.NET Core Web API · EF Core · SQL Server · JWT · AutoMapper · AWS S3 · xUnit · GitHub Actions · Docker",
    description:
      "Clean Architecture API for articles and newspaper data with pagination, tag filtering, and configurable SQL Server or AWS S3 storage. Covered by 40 unit tests, built and tested in GitHub Actions, and containerized with Docker.",
    image: "/images/project_articles.webp",
    tags: [".NET 10", "AWS S3 · 40 Tests", "2025"],
    details: {
      problem:
        "Article and newspaper data had to be served page by page, without tying the API to a single place to store it.",
      solution: [
        "Storage sits behind an interface, and one setting switches between SQL Server and AWS S3 without touching the business code.",
        "Results are paginated, up to 50 per page, and can be filtered by tag.",
        "JWT, restricted CORS and central exception handling protect the endpoints, and Serilog records what happens.",
        "40 unit tests with xUnit, Moq and FluentAssertions run in GitHub Actions together with the build.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Articles_API_Task_02" },
      { text: "Swagger UI", url: "http://faresarticles.runasp.net/swagger/index.html" },
    ],
  },
  {
    id: "travel-booking",
    category: "mvc",
    title: "Travel Booking System",
    techString: "ASP.NET Core 10 · MVC · ASP.NET Identity · xUnit",
    description:
      "Production-ready travel booking platform built and delivered to a freelance client within 3 weeks, with role- and permission-based access through ASP.NET Identity and validated image uploads.",
    image: "/images/project_travel.webp",
    tags: ["MVC", "Freelance · 3 Weeks", "2026"],
    details: {
      problem:
        "Bookings had to stay correct when a trip fills up or someone books it twice, and staff needed different permissions.",
      solution: [
        "One booking service holds the rules: no double booking, no booking a full trip, and cancelling gives the seat back.",
        "Users, employees and admins each see their own side, and an admin chooses what every employee may do.",
        "Uploaded images are validated before they are stored.",
        "xUnit tests cover duplicate bookings, seat counts and the order of the booking history.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/TravelBookingSystem" },
      { text: "Live Demo", url: "http://farestravel.runasp.net/" },
    ],
  },
  {
    id: "yara-b",
    category: "fullstack",
    title: "YARA B Online Store",
    techString: "Shopify · E-Commerce",
    description:
      "Live online store for YARA B, a modest-wear brand in Egypt, built on Shopify and delivered to the client. Shoppers browse the collections, pick a product and check out online.",
    image: "/images/project_yara.webp",
    tags: ["Shopify", "Freelance · Live Store"],
    links: [{ text: "Visit Store", url: "https://yara-b.com" }],
  },
  {
    id: "go-egypt",
    category: "fullstack",
    title: "Go Egypt",
    techString: "Angular · ASP.NET Core Web API",
    description:
      "Graduation project of the Digital Egypt Pioneers Initiative (DEPI), built by a team of 6 with an Angular frontend and an ASP.NET Core Web API backend. It won 2nd place in the Software Development Track (Round 3).",
    image: "/images/project_go_egypt.svg",
    tags: ["Angular", "DEPI · 2nd Place"],
    links: [],
  },
  {
    id: "company-management",
    category: "mvc",
    title: "Company Management System (MVC)",
    techString: "ASP.NET Core MVC · EF Core · SQL Server · ASP.NET Identity · LINQ · C#",
    description:
      "Multi-role system (Admin/Manager/Staff) built with ASP.NET Core MVC and ASP.NET Identity for secure department and employee management.",
    image: "/images/project_company.webp",
    tags: ["MVC", "Identity · 3 Roles", "2025"],
    details: {
      problem:
        "Departments, employees and accounts needed one secure place, where each role can only do what it is allowed to.",
      solution: [
        "Departments and employees are managed in one app, with search by name and employee photos.",
        "ASP.NET Identity handles users and roles, and only an admin can delete an employee.",
        "People sign in with an account, Google or Facebook, and reset a password by email or SMS.",
        "Generic repositories and a unit of work keep data access out of the controllers.",
      ],
    },
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Company.Fares" },
      { text: "Live Demo", url: "http://company-fares.runasp.net/Account/SignIn?ReturnUrl=%2F" },
    ],
  },
];

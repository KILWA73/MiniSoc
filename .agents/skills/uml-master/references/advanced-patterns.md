# Advanced UML Patterns Reference

Templates and patterns for complex system architectures.
Read this file when the system involves any of the topics listed below.

---

## 1. C4 Model — Full System (Context + Container)

Use for: Enterprise systems, microservices, multi-team architectures.

### C4 Context Level (who uses the system?)
```plantuml
@startuml C4_Context
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Context.puml

title System Context — [Your System Name]

Person(user, "End User", "Uses the application via web or mobile")
Person(admin, "Admin", "Manages system configuration and users")
System(system, "[Your System]", "Core platform that handles [main purpose]")
System_Ext(payment, "Stripe", "Payment processing and billing")
System_Ext(email, "SendGrid", "Transactional email delivery")
System_Ext(auth, "Auth0", "Identity and access management")

Rel(user, system, "Uses", "HTTPS")
Rel(admin, system, "Administers", "HTTPS")
Rel(system, payment, "Processes payments", "REST API")
Rel(system, email, "Sends emails", "REST API")
Rel(system, auth, "Authenticates users", "OIDC/OAuth2")
@enduml
```

### C4 Container Level (what runs in the system?)
```plantuml
@startuml C4_Container
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Container.puml

title Container Diagram — [Your System Name]

Person(user, "End User")
Person_Ext(admin, "Admin")

System_Boundary(sys, "[Your System]") {
  Container(spa, "Single-Page App", "React / TypeScript", "User-facing web application")
  Container(api, "API Gateway", "Node.js / Express", "Routes and authenticates all requests")
  Container(svc_user, "User Service", "Python / FastAPI", "Handles user accounts and profiles")
  Container(svc_order, "Order Service", "Java / Spring Boot", "Manages orders and inventory")
  ContainerDb(db_user, "User DB", "PostgreSQL", "Stores user data")
  ContainerDb(db_order, "Order DB", "PostgreSQL", "Stores order data")
  Container(cache, "Cache", "Redis", "Session and hot data cache")
  Container(queue, "Message Queue", "RabbitMQ", "Async event bus")
}

Rel(user, spa, "Uses", "HTTPS")
Rel(spa, api, "API calls", "REST / JSON")
Rel(api, svc_user, "Routes to", "gRPC")
Rel(api, svc_order, "Routes to", "gRPC")
Rel(svc_user, db_user, "Reads/Writes", "SQL")
Rel(svc_order, db_order, "Reads/Writes", "SQL")
Rel(svc_user, cache, "Caches", "Redis Protocol")
Rel(svc_order, queue, "Publishes events", "AMQP")
@enduml
```

---

## 2. Microservices with API Gateway

```plantuml
@startuml
skinparam BackgroundColor #FAFAFA
skinparam ComponentBackgroundColor #FFFFFF
skinparam ArrowColor #2C3E50
skinparam FontName Segoe UI
skinparam Shadowing false
skinparam RoundCorner 10

left to right direction
title Microservices Architecture — API Gateway Pattern

actor "Client\n(Browser/Mobile)" as Client #D6EAF8

rectangle "Edge Layer" #EBF5FB {
  component "API Gateway\n<<Kong / AWS APIGw>>" as GW #AED6F1
  component "Load Balancer\n<<nginx>>" as LB #AED6F1
}

rectangle "Service Mesh" #EAFAF1 {
  component "Auth Service\n<<Node.js>>" as Auth #A9DFBF
  component "User Service\n<<Python>>" as UserSvc #A9DFBF
  component "Product Service\n<<Java>>" as ProdSvc #A9DFBF
  component "Order Service\n<<Go>>" as OrderSvc #A9DFBF
  component "Notification Service\n<<Python>>" as NotifSvc #A9DFBF
}

rectangle "Data Layer" #FEF9E7 {
  database "User DB\n<<PostgreSQL>>" as UserDB #FAD7A0
  database "Product DB\n<<MongoDB>>" as ProdDB #FAD7A0
  database "Order DB\n<<PostgreSQL>>" as OrderDB #FAD7A0
  component "Message Broker\n<<RabbitMQ>>" as MQ #D2B4DE
  component "Redis Cache\n<<read-through>>" as Cache #D2B4DE
}

Client --> LB : HTTPS
LB --> GW
GW --> Auth : validate JWT
GW --> UserSvc : /users/**
GW --> ProdSvc : /products/**
GW --> OrderSvc : /orders/**

UserSvc --> UserDB
ProdSvc --> ProdDB
ProdSvc --> Cache : hot products
OrderSvc --> OrderDB
OrderSvc --> MQ : order.created event
MQ --> NotifSvc : consume events
@enduml
```

---

## 3. OAuth 2.0 / JWT Authentication Flow

```plantuml
@startuml
skinparam BackgroundColor #FAFAFA
skinparam ParticipantBackgroundColor #FFFFFF
skinparam ParticipantBorderColor #2C3E50
skinparam ArrowColor #2C3E50
skinparam NoteBackgroundColor #FEF9E7
skinparam NoteBorderColor #F0B27A
skinparam FontName Segoe UI
skinparam SequenceGroupBorderColor #BDC3C7

title OAuth 2.0 Authorization Code Flow + JWT

actor "User" as U
participant "Browser\n<<SPA>>" as B #AED6F1
participant "API Gateway\n<<backend>>" as GW #A9DFBF
participant "Auth Server\n<<OAuth2/OIDC>>" as AS #FDEDEC
database "Token Store\n<<Redis>>" as TS #FAD7A0
participant "Resource Server\n<<protected API>>" as RS #A9DFBF

== Login ==
U -> B : Click "Login"
B -> AS : GET /authorize\n?client_id=...&redirect_uri=...&scope=openid profile
AS --> U : Login form
U -> AS : Submit credentials
AS -> AS : Validate credentials
AS --> B : Redirect + authorization_code

== Token Exchange ==
B -> GW : POST /auth/token\n{code, client_id, client_secret}
GW -> AS : POST /token\n{code, grant_type=authorization_code}
AS --> GW : {access_token (JWT), refresh_token, id_token}
GW -> TS : Cache refresh_token (TTL: 30 days)
GW --> B : Set httpOnly cookie (access_token)\nSet-Cookie: auth=JWT; HttpOnly; Secure; SameSite=Strict
note right : JWT never exposed\nto JavaScript

== Authenticated Request ==
B -> GW : GET /api/profile\nCookie: auth=JWT
GW -> GW : Verify JWT signature\nCheck expiry + scope
GW -> RS : Forward request\nX-User-Id: {sub}\nX-Scope: {scope}
RS --> GW : 200 OK {data}
GW --> B : 200 OK {data}

== Token Refresh ==
B -> GW : Any request with expired JWT
GW -> TS : Get refresh_token for user
TS --> GW : refresh_token
GW -> AS : POST /token\n{grant_type=refresh_token, refresh_token}
AS --> GW : New access_token (JWT)
GW --> B : New httpOnly cookie set
@enduml
```

---

## 4. Event-Driven Architecture

```plantuml
@startuml
skinparam BackgroundColor #FAFAFA
skinparam ComponentBackgroundColor #FFFFFF
skinparam ArrowColor #2C3E50
skinparam FontName Segoe UI
skinparam Shadowing false

left to right direction
title Event-Driven Architecture — Domain Event Pattern

rectangle "Producers" #EBF5FB {
  component "Order Service" as OS #AED6F1
  component "User Service" as US #AED6F1
  component "Payment Service" as PS #FDEDEC
}

rectangle "Event Bus" #F4ECF7 {
  component "Message Broker\n<<Kafka>>" as KB #D2B4DE
  note bottom of KB : Topics:\n- order.created\n- order.paid\n- user.registered\n- payment.failed
}

rectangle "Consumers" #EAFAF1 {
  component "Notification Service" as NS #A9DFBF
  component "Analytics Service" as AS #A9DFBF
  component "Inventory Service" as IS #A9DFBF
  component "Fulfillment Service" as FS #A9DFBF
}

OS --> KB : order.created\norder.cancelled
US --> KB : user.registered\nuser.deleted
PS --> KB : payment.succeeded\npayment.failed

KB --> NS : order.created\npayment.succeeded
KB --> AS : all events (audit log)
KB --> IS : order.created\norder.cancelled
KB --> FS : payment.succeeded
@enduml
```

---

## 5. CI/CD Pipeline

```plantuml
@startuml
skinparam BackgroundColor #FAFAFA
skinparam ActivityBackgroundColor #FFFFFF
skinparam ActivityBorderColor #2C3E50
skinparam ArrowColor #2C3E50
skinparam FontName Segoe UI
skinparam Shadowing false

title CI/CD Pipeline — GitHub Actions + AWS

|Developer|
start
:git push / PR opened;

|GitHub Actions|
:Trigger CI Pipeline;
fork
  :Lint & Format Check;
fork again
  :Unit Tests;
fork again
  :Security Scan\n(Snyk / Trivy);
end fork

if (All checks pass?) then (yes)
  :Build Docker Image;
  :Push to ECR\n(staging tag);
  
  |Staging Environment|
  :Deploy to ECS Staging;
  :Run E2E Tests\n(Playwright);
  :Run Load Tests\n(k6);
  
  if (Tests pass?) then (yes)
    |GitHub Actions|
    :Tag image :production;
    :Manual Approval Gate;
    
    |Developer|
    :Approve Deployment;
    
    |Production Environment|
    :Blue/Green Deploy to ECS;
    :Health Check;
    :Shift 10% Traffic;
    :Monitor 5min (CloudWatch);
    :Shift 100% Traffic;
    :Notify Slack #releases;
    stop
  else (no)
    |Developer|
    :Notify: E2E Failed;
    stop
  endif
else (no)
  |Developer|
  :Notify: CI Failed;
  stop
endif
@enduml
```

---

## 6. Database Schema Pattern (ER)

```plantuml
@startuml
skinparam BackgroundColor #FAFAFA
skinparam ClassBackgroundColor #FFFFFF
skinparam ClassBorderColor #E67E22
skinparam ClassHeaderBackgroundColor #E67E22
skinparam ClassHeaderFontColor #FFFFFF
skinparam ArrowColor #2C3E50
skinparam FontName Segoe UI
skinparam Shadowing false
skinparam RoundCorner 6

title Entity Relationship Diagram — E-Commerce Platform

entity "users" as U {
  * id : UUID <<PK>>
  --
  * email : VARCHAR(255) <<UNIQUE>>
  * password_hash : VARCHAR(255)
  first_name : VARCHAR(100)
  last_name : VARCHAR(100)
  * role : ENUM(customer, admin)
  * created_at : TIMESTAMP
  updated_at : TIMESTAMP
}

entity "orders" as O {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  * status : ENUM(pending, paid, shipped, delivered, cancelled)
  * total_amount : DECIMAL(10,2)
  * currency : VARCHAR(3)
  shipping_address_id : UUID <<FK>>
  * created_at : TIMESTAMP
  paid_at : TIMESTAMP
}

entity "order_items" as OI {
  * id : UUID <<PK>>
  --
  * order_id : UUID <<FK>>
  * product_id : UUID <<FK>>
  * quantity : INTEGER
  * unit_price : DECIMAL(10,2)
}

entity "products" as P {
  * id : UUID <<PK>>
  --
  * name : VARCHAR(255)
  description : TEXT
  * price : DECIMAL(10,2)
  * stock_quantity : INTEGER
  * category_id : UUID <<FK>>
  * sku : VARCHAR(100) <<UNIQUE>>
  is_active : BOOLEAN
}

entity "categories" as C {
  * id : UUID <<PK>>
  --
  * name : VARCHAR(100)
  parent_id : UUID <<FK>>
}

entity "addresses" as A {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  street : VARCHAR(255)
  city : VARCHAR(100)
  country : VARCHAR(100)
  postal_code : VARCHAR(20)
  is_default : BOOLEAN
}

U ||--o{ O : "places"
U ||--o{ A : "has"
O ||--o{ OI : "contains"
O }o--|| A : "ships to"
OI }o--|| P : "references"
P }o--|| C : "belongs to"
C ||--o{ C : "subcategory of"
@enduml
```

---

## Choosing the Right Pattern

| Scenario                              | Use Pattern               |
|---------------------------------------|---------------------------|
| Large enterprise / multi-team         | C4 Model (1+2)            |
| REST API platform                     | Microservices (3)          |
| User login / security                 | Auth Flow (4)              |
| Decoupled services, async             | Event-Driven (5)           |
| DevOps / deployment                   | CI/CD Pipeline (6)         |
| Data modeling / SQL design            | ER Diagram (7)             |
| Single web/mobile app                 | Component + Sequence       |
| AI/ML pipeline                        | Activity + Component       |

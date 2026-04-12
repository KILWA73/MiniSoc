# Diagram Styles Reference

Complete styling templates for each PlantUML diagram type.
Copy the relevant block into your diagram as the base skin.

---

## Use Case Diagram

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  ActorBackgroundColor #D6EAF8
  ActorBorderColor #2980B9
  UsecaseBackgroundColor #FFFFFF
  UsecaseBorderColor #2C3E50
  ArrowColor #2C3E50
  FontName Segoe UI
  FontSize 13
  RoundCorner 12
  Shadowing false
}
skinparam package {
  BackgroundColor #F0F3F4
  BorderColor #BDC3C7
}
```

## Sequence Diagram

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  ParticipantBackgroundColor #FFFFFF
  ParticipantBorderColor #2C3E50
  ActorBackgroundColor #D6EAF8
  ActorBorderColor #2980B9
  ArrowColor #2C3E50
  LifeLineBorderColor #BDC3C7
  SequenceGroupBorderColor #BDC3C7
  SequenceGroupBackgroundColor #F9F9F9
  NoteBackgroundColor #FEF9E7
  NoteBorderColor #F0B27A
  FontName Segoe UI
  FontSize 12
  Shadowing false
}
```

## Class Diagram

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  ClassBackgroundColor #FFFFFF
  ClassBorderColor #2C3E50
  ClassHeaderBackgroundColor #2C3E50
  ClassHeaderFontColor #FFFFFF
  ClassFontSize 13
  ClassAttributeFontSize 12
  ArrowColor #2C3E50
  NoteBackgroundColor #FEF9E7
  NoteBorderColor #F0B27A
  FontName Segoe UI
  Shadowing false
  RoundCorner 8
}
skinparam package {
  BackgroundColor #F0F3F4
  BorderColor #BDC3C7
  FontStyle Bold
}
```

## Component Diagram

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  ComponentBackgroundColor #FFFFFF
  ComponentBorderColor #2C3E50
  ComponentFontSize 13
  InterfaceBackgroundColor #D6EAF8
  InterfaceBorderColor #2980B9
  DatabaseBackgroundColor #FAD7A0
  DatabaseBorderColor #E67E22
  ArrowColor #2C3E50
  FontName Segoe UI
  Shadowing false
  RoundCorner 8
}
skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #2C3E50
  RoundCorner 10
}
skinparam node {
  BackgroundColor #EBF5FB
  BorderColor #2980B9
}
```

## Deployment Diagram

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  NodeBackgroundColor #EBF5FB
  NodeBorderColor #2980B9
  NodeFontStyle Bold
  DatabaseBackgroundColor #FAD7A0
  DatabaseBorderColor #E67E22
  ArtifactBackgroundColor #FDEDEC
  ArtifactBorderColor #E74C3C
  ArrowColor #2C3E50
  FontName Segoe UI
  FontSize 12
  Shadowing false
  RoundCorner 8
}
skinparam cloud {
  BackgroundColor #EAF2FF
  BorderColor #2980B9
}
```

## ER Diagram (using class notation)

```plantuml
skinparam {
  BackgroundColor #FAFAFA
  ClassBackgroundColor #FFFFFF
  ClassBorderColor #E67E22
  ClassHeaderBackgroundColor #E67E22
  ClassHeaderFontColor #FFFFFF
  ArrowColor #2C3E50
  FontName Segoe UI
  FontSize 12
  Shadowing false
  RoundCorner 6
}
```

## C4 Context Diagram

```plantuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Context.puml

skinparam {
  BackgroundColor #FAFAFA
  FontName Segoe UI
  Shadowing false
}
```

*Note: C4 requires the C4-PlantUML library. Always include the `!include` line at the top.*

---

## Color Reference Card

| Role                  | Hex       | Usage                              |
|-----------------------|-----------|------------------------------------|
| Primary Blue          | `#2980B9` | Frontend, UI, web clients          |
| Light Blue BG         | `#D6EAF8` | Actor backgrounds, user elements   |
| Primary Green         | `#27AE60` | Backend services, APIs             |
| Light Green BG        | `#A9DFBF` | Service participants               |
| Primary Orange        | `#E67E22` | Databases, storage, persistence    |
| Light Orange BG       | `#FAD7A0` | Database components                |
| Primary Red           | `#E74C3C` | Auth, security, errors, warnings   |
| Primary Purple        | `#8E44AD` | Queue, events, async               |
| Light Purple BG       | `#D2B4DE` | Cache, message brokers             |
| Primary Teal          | `#16A085` | Cache, CDN, performance            |
| Gold / Amber          | `#F39C12` | AI/ML components, analytics        |
| Neutral Dark          | `#2C3E50` | Arrows, borders, headers           |
| Neutral Light         | `#BDC3C7` | Secondary borders, dividers        |
| Background            | `#FAFAFA` | All diagram backgrounds            |
| External/3rd party    | `#95A5A6` | Stripe, Firebase, external APIs    |
| Note Background       | `#FEF9E7` | All note elements                  |
| Note Border           | `#F0B27A` | All note borders                   |

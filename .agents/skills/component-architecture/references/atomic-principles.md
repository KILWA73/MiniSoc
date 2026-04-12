# Atomic Design Principles

This is a brief taxonomy to help you classify components correctly according to Atomic Design.

## 1. Atoms
The smallest indivisible UI components. They have no sub-components. They rely entirely on passed props.
- **Examples**: Button, Input, Checkbox, Icon, Typography.

## 2. Molecules
Simple UI combinations of two or more Atoms. They serve a single, clear functional purpose.
- **Examples**: Search Bar (Input + Button), Form Field (Label + Input + ErrorText), Avatar (Image + Badge).

## 3. Organisms
Relatively complex components that form distinct sections of an interface. They combine Atoms, Molecules, and sometimes other smaller Organisms.
- **Examples**: Header/Navbar, Product Grid, Data Table, Sidebar.

## 4. Templates
Page-level layout structures that dictate where Organisms reside. They do not contain content directly, only placeholders.
- **Examples**: Dashboard Layout, Two-Column Layout.

## 5. Pages
Specific instances of Templates populated with real data and connected to the router or state management.

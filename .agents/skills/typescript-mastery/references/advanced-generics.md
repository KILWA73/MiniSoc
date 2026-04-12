# Advanced Generics Reference

Use generics to create reusable and type-safe components.
Example constraints:
`function merge<T extends object, U extends object>(obj1: T, obj2: U): T & U`

Use Mapped Types for transforming types:
`type Optional<T> = { [P in keyof T]?: T[P] };`
